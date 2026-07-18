import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { appendAudit } from '@/lib/admin/phase10-audit'
import { forbidden, requireAdminPermission } from '@/lib/admin/phase10-server'
import { prisma } from '@/lib/prisma'

const ActionSchema = z.object({
  testId: z.string().min(1),
  action: z.enum(['MARK_REVIEW', 'PUBLISH', 'ARCHIVE', 'ROLLBACK']),
  reason: z.string().min(8).max(500),
})

const PERMISSION_BY_ACTION = {
  MARK_REVIEW: 'content.update_draft',
  PUBLISH: 'content.publish',
  ARCHIVE: 'content.archive',
  ROLLBACK: 'content.rollback',
} as const

export async function GET(req: NextRequest) {
  const actor = await requireAdminPermission('admin.read')
  if (!actor) return forbidden()
  const status = req.nextUrl.searchParams.get('status') ?? undefined
  const tests = await prisma.ieltsTest.findMany({
    where: status ? { status: status as any } : {},
    orderBy: [{ updatedAt: 'desc' }],
    take: 100,
    select: {
      id: true,
      slug: true,
      title: true,
      testType: true,
      mode: true,
      status: true,
      rightsStatus: true,
      publishedAt: true,
      versions: {
        orderBy: { version: 'desc' },
        take: 1,
        select: { id: true, version: true, status: true, _count: { select: { attempts: true } } },
      },
    },
  })
  const [testsByStatus, testsByType, writingTasks, speakingTasks, audioAssets, visualAssets, provenance] = await Promise.all([
    prisma.ieltsTest.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.ieltsTest.groupBy({ by: ['testType'], _count: { _all: true } }),
    prisma.writingTask.count({ where: { sourceType: 'phase11_original' } }),
    prisma.speakingTask.count({ where: { slug: { startsWith: 'ielts-speaking-set-' } } }),
    prisma.ieltsAudioAsset.count(),
    prisma.ieltsVisualAsset.count(),
    prisma.contentProvenance.count({ where: { generationBatch: 'phase11-batch-001' } }),
  ])
  return NextResponse.json({
    tests,
    summary: { testsByStatus, testsByType, writingTasks, speakingTasks, audioAssets, visualAssets, provenance },
    workflow: ['REVIEW', 'PUBLISHED', 'ARCHIVED'],
  })
}

export async function PATCH(req: Request) {
  const parsed = ActionSchema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid IELTS admin action', details: parsed.error.flatten() }, { status: 400 })
  const actor = await requireAdminPermission(PERMISSION_BY_ACTION[parsed.data.action])
  if (!actor) return forbidden()

  try {
    const test = await applyAction(parsed.data)
    appendAudit(actor, {
      action: `ielts.content.${parsed.data.action.toLowerCase()}`,
      targetType: 'IELTS_TESTS',
      targetId: test.id,
      status: 'success',
      summary: `${parsed.data.action} ${test.slug}`,
      metadata: { reason: parsed.data.reason, status: test.status },
    })
    return NextResponse.json({ test })
  } catch (error) {
    appendAudit(actor, {
      action: `ielts.content.${parsed.data.action.toLowerCase()}`,
      targetType: 'IELTS_TESTS',
      targetId: parsed.data.testId,
      status: 'failure',
      summary: 'IELTS content workflow action failed',
      metadata: { reason: parsed.data.reason, error: error instanceof Error ? error.message : 'unknown' },
    })
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Workflow action failed' }, { status: 400 })
  }
}

async function applyAction(input: z.infer<typeof ActionSchema>) {
  if (input.action === 'ROLLBACK') {
    return prisma.$transaction(async tx => {
      const latest = await tx.ieltsTestVersion.findFirst({
        where: { testId: input.testId },
        orderBy: { version: 'desc' },
        select: { id: true },
      })
      if (latest) {
        await tx.ieltsTestVersion.update({ where: { id: latest.id }, data: { status: 'ARCHIVED' } })
      }
      return tx.ieltsTest.update({ where: { id: input.testId }, data: { status: 'ARCHIVED' } })
    })
  }

  const status = input.action === 'MARK_REVIEW'
    ? 'REVIEW'
    : input.action === 'PUBLISH'
      ? 'PUBLISHED'
      : 'ARCHIVED'
  return prisma.ieltsTest.update({
    where: { id: input.testId },
    data: {
      status,
      publishedAt: status === 'PUBLISHED' ? new Date() : undefined,
      reviewedBy: input.action === 'MARK_REVIEW' ? 'admin-review-workflow' : undefined,
    },
  })
}
