import { NextRequest, NextResponse } from 'next/server'

import { appendAudit } from '@/lib/admin/phase10-audit'
import { createDraftContentDurable, editContentDraftDurable, listContentRecordsDurable, TransitionSchema, transitionContentDurable } from '@/lib/admin/phase10-content'
import { AdminContentDomainSchema, EditorialStatusSchema } from '@/lib/admin/phase10-policy'
import { badRequest, forbidden, requireAdminPermission } from '@/lib/admin/phase10-server'

export async function GET(req: NextRequest) {
  const actor = await requireAdminPermission('admin.read')
  if (!actor) return forbidden()
  const domain = AdminContentDomainSchema.optional().safeParse(req.nextUrl.searchParams.get('domain') ?? undefined)
  const status = EditorialStatusSchema.optional().safeParse(req.nextUrl.searchParams.get('status') ?? undefined)
  const search = req.nextUrl.searchParams.get('search') ?? undefined
  if (!domain.success || !status.success) return badRequest('Invalid filter.')
  const records = await listContentRecordsDurable({ domain: domain.data, status: status.data, search })
  return NextResponse.json({
    records,
    total: records.length,
    workflow: ['DRAFT', 'IN_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED'],
  })
}

export async function POST(req: Request) {
  const actor = await requireAdminPermission('content.create')
  if (!actor) return forbidden()
  try {
    const record = await createDraftContentDurable(actor, await req.json())
    appendAudit(actor, {
      action: 'content.create_draft',
      targetType: record.domain,
      targetId: record.id,
      status: 'success',
      summary: `Created draft ${record.title}`,
      metadata: { domain: record.domain, version: record.currentVersion },
    })
    return NextResponse.json({ record }, { status: 201 })
  } catch (error) {
    appendAudit(actor, {
      action: 'content.create_draft',
      targetType: 'content',
      status: 'failure',
      summary: 'Draft creation failed',
      metadata: { error: error instanceof Error ? error.message : 'unknown' },
    })
    return badRequest(error)
  }
}

export async function PATCH(req: Request) {
  const actor = await requireAdminPermission('admin.read')
  if (!actor) return forbidden()
  let body: Record<string, unknown> = {}
  try {
    body = await req.json()
    const transition = body.transition
    if (transition) {
      const parsed = TransitionSchema.parse(transition)
      const record = await transitionContentDurable(actor, parsed)
      appendAudit(actor, {
        action: `content.${parsed.action.toLowerCase()}`,
        targetType: record.domain,
        targetId: record.id,
        status: 'success',
        summary: `${parsed.action} ${record.title}`,
        metadata: { version: record.currentVersion, status: record.status },
      })
      return NextResponse.json({ record })
    }
    if (typeof body.id !== 'string') return badRequest('Missing content id.')
    const record = await editContentDraftDurable(actor, body.id, body.payload)
    appendAudit(actor, {
      action: 'content.edit_draft',
      targetType: record.domain,
      targetId: record.id,
      status: 'success',
      summary: `Edited draft ${record.title}`,
      metadata: { version: record.currentVersion },
    })
    return NextResponse.json({ record })
  } catch (error) {
    appendAudit(actor, {
      action: body && typeof body === 'object' && 'transition' in body ? 'content.transition_failed' : 'content.edit_draft_failed',
      targetType: 'content',
      status: 'failure',
      summary: 'Content privileged operation failed',
      metadata: { error: error instanceof Error ? error.message : 'unknown' },
    })
    return badRequest(error)
  }
}
