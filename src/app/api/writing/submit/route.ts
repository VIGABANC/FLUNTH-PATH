import { NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { ensureUserProfile } from '@/lib/user-profile'
import { evaluateWriting } from '@/lib/writing/writing-evaluator'
import { countWritingWords, createSubmissionHash } from '@/lib/writing/writing-pipeline'

const SubmitWritingSchema = z.object({
  taskId: z.string().min(1),
  draftId: z.string().min(1).optional(),
  plainText: z.string().trim().min(1).max(20000),
  tiptapJson: z.unknown().optional(),
  mode: z.enum(['practice', 'exam']).default('practice'),
  timeUsedSeconds: z.number().int().min(0).max(86400).default(0),
  idempotencyKey: z.string().min(8).max(120).optional(),
})

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
    }

    const parsed = SubmitWritingSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request', details: parsed.error }, { status: 400 })
    }
    const { taskId, draftId, plainText, tiptapJson, mode, timeUsedSeconds } = parsed.data

    await ensureUserProfile(user)

    const task = await prisma.writingTask.findFirst({ where: { id: taskId, status: 'PUBLISHED' } })
    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    if (draftId) {
      const draft = await prisma.writingDraft.findFirst({
        where: { id: draftId, userId: user.id, taskId },
        select: { id: true },
      })
      if (!draft) {
        return NextResponse.json({ error: 'Draft not found' }, { status: 404 })
      }
    }

    const submissionHash = createSubmissionHash(plainText)

    const duplicate = await prisma.writingSubmission.findFirst({
      where: {
        userId: user.id,
        taskId,
        submissionHash,
        status: { in: ['PENDING_ASSESSMENT', 'COMPLETED'] },
      },
      orderBy: { submittedAt: 'desc' },
      include: {
        assessments: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: { errors: true },
        },
      },
    })

    if (duplicate?.assessments[0]) {
      return NextResponse.json({
        submission: duplicate,
        assessment: duplicate.assessments[0],
        duplicate: true,
      })
    }

    const draft = draftId
      ? null
      : await prisma.writingDraft.upsert({
          where: { userId_taskId: { userId: user.id, taskId } },
          create: {
            userId: user.id,
            taskId,
            taskVersion: task.version,
            plainText,
            tiptapJson: tiptapJson as object,
            wordCount: countWritingWords(plainText),
            localRevision: 0,
            serverRevision: 1,
            lastSavedAt: new Date(),
          },
          update: {
            taskVersion: task.version,
            plainText,
            tiptapJson: tiptapJson as object,
            wordCount: countWritingWords(plainText),
            serverRevision: { increment: 1 },
            lastSavedAt: new Date(),
          },
          select: { id: true },
        })

    const effectiveWordCount = countWritingWords(plainText)

    const submission = await prisma.writingSubmission.create({
      data: {
        userId: user.id,
        taskId,
        taskVersion: task.version,
        draftId: draftId ?? draft?.id,
        plainTextSnapshot: plainText,
        tiptapJsonSnapshot: tiptapJson as object,
        submissionHash,
        effectiveWordCount,
        startedAt: new Date(Date.now() - timeUsedSeconds * 1000),
        timeUsedSeconds,
        mode,
        status: 'PENDING_ASSESSMENT',
      }
    })

    // Fire and forget evaluation (or await it depending on UX needs)
    // Usually we want to return immediately and let the client poll or use WebSockets,
    // but for simplicity we'll await it here so the client gets the result immediately.
    const evalResult = await evaluateWriting({ submissionId: submission.id })

    if (!evalResult.success) {
      return NextResponse.json({ error: 'Assessment failed', details: evalResult.error }, { status: 500 })
    }

    const assessment = await prisma.writingAssessment.findFirst({
      where: { submissionId: submission.id },
      include: { errors: true }
    })

    return NextResponse.json({ submission, assessment })
  } catch (error: any) {
    console.error('Writing submit error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
