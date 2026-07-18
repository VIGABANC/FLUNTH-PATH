import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createPersistedAttempt, findActivePersistedAttempt } from '@/lib/ielts/attempt-store'
import { getPhase8Mock, stripAnswerKeys } from '@/lib/ielts/phase8-content'
import { getCurrentUser } from '@/lib/auth'
import { ensureUserProfile } from '@/lib/user-profile'

const StartAttemptSchema = z.object({
  mockSlug: z.string().min(1),
  sectionId: z.string().optional(),
  mode: z.enum(['practice', 'section', 'full_mock']).default('full_mock'),
  lockedExamMode: z.boolean().default(false),
  resume: z.boolean().default(true),
})

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const parsed = StartAttemptSchema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request', details: parsed.error }, { status: 400 })
  const body = parsed.data
  const mock = getPhase8Mock(body.mockSlug)
  if (!mock) return NextResponse.json({ error: 'IELTS mock not found' }, { status: 404 })

  await ensureUserProfile(user)
  const durationMinutes = body.sectionId
    ? mock.sections.find(section => section.id === body.sectionId)?.durationMinutes ?? 60
    : mock.sections.reduce((sum, section) => sum + section.durationMinutes, 0)
  const resumed = body.resume
    ? await findActivePersistedAttempt({
        userId: user.id,
        mockSlug: mock.slug,
        mode: body.mode,
        lockedExamMode: body.lockedExamMode,
      })
    : null
  const attempt = resumed ?? await createPersistedAttempt({
    userId: user.id,
    mock,
    durationMinutes,
    mode: body.mode,
    lockedExamMode: body.lockedExamMode,
  })

  return NextResponse.json({
    attempt,
    mock: stripAnswerKeys(mock),
    resumed: Boolean(resumed),
    assistancePolicy: {
      noTutor: attempt.lockedExamMode,
      noTranslation: attempt.lockedExamMode,
      noDictionary: attempt.lockedExamMode,
      noGrammarCorrection: attempt.lockedExamMode,
      noAnswerFeedback: attempt.lockedExamMode,
      noModelAnswerBeforeSubmission: attempt.lockedExamMode,
      notice: 'Browser extensions cannot be fully controlled; this mode disables FluentPath assistance tools.',
    },
  })
}
