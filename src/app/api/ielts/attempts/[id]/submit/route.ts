import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { autosavePersistedAttempt, getPersistedAttempt, submitPersistedAttempt } from '@/lib/ielts/attempt-store'
import { getCurrentUser } from '@/lib/auth'
import { getPhase8Mock } from '@/lib/ielts/phase8-content'
import { recordIeltsLearnerProgress } from '@/lib/ielts/learner-progress'
import { buildMockResult } from '@/lib/ielts/scoring'

const SubmitSchema = z.object({
  responses: z.array(z.object({
    questionId: z.string(),
    value: z.unknown(),
    timeSpentSeconds: z.number().int().min(0).optional(),
    flagged: z.boolean().optional(),
  })).optional(),
  flaggedQuestionIds: z.array(z.string()).optional(),
  networkEvent: z.object({
    type: z.string().min(1),
    detail: z.string().optional(),
  }).optional(),
  clientState: z.unknown().optional(),
  writingBands: z.object({
    task1: z.number().min(0).max(9).nullable().optional(),
    task2: z.number().min(0).max(9).nullable().optional(),
  }).optional(),
  speakingBand: z.number().min(0).max(9).nullable().optional(),
  elapsedSecondsBySkill: z.record(z.enum(['LISTENING', 'READING', 'WRITING', 'SPEAKING']), z.number().int().min(0)).optional(),
})

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const parsed = SubmitSchema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request', details: parsed.error }, { status: 400 })
  const body = parsed.data
  const attempt = await autosavePersistedAttempt(id, user.id, {
    responses: body.responses,
    flaggedQuestionIds: body.flaggedQuestionIds,
    networkEvent: body.networkEvent,
    clientState: body.clientState,
  }) ?? await getPersistedAttempt(id, user.id)
  if (!attempt) return NextResponse.json({ error: 'Attempt not found' }, { status: 404 })
  if (attempt.result) return NextResponse.json({ attempt, result: attempt.result })
  if (attempt.lockedExamMode && (body.writingBands !== undefined || body.speakingBand !== undefined)) {
    return NextResponse.json({
      error: 'Locked IELTS exam mode does not accept browser-supplied Writing or Speaking scores.',
    }, { status: 400 })
  }
  const mock = getPhase8Mock(attempt.mockSlug)
  if (!mock) return NextResponse.json({ error: 'IELTS mock not found' }, { status: 404 })

  const expired = Date.now() >= new Date(attempt.expiresAt).getTime()
  const result = buildMockResult({
    mock,
    responses: attempt.responses,
    writingBands: body.writingBands,
    speakingBand: body.speakingBand,
    elapsedSecondsBySkill: body.elapsedSecondsBySkill,
  })
  const submitted = await submitPersistedAttempt(id, user.id, result, expired)
  const learnerProgress = submitted
    ? await recordIeltsLearnerProgress(submitted, result).catch(error => ({
      error: error instanceof Error ? error.message : 'Could not record IELTS learner progress.',
    }))
    : null
  return NextResponse.json({ attempt: submitted, result, learnerProgress })
}
