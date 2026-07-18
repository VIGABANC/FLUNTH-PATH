import { NextRequest, NextResponse } from 'next/server'
import { getPersistedAttempt } from '@/lib/ielts/attempt-store'
import { getCurrentUser } from '@/lib/auth'
import { IELTS_EXAM_ASSISTANCE_BLOCKS, isAssistanceAllowed } from '@/lib/ielts/exam-policy'

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const body = await req.json()
  const attempt = body.attemptId ? await getPersistedAttempt(body.attemptId, user.id) : null
  if (attempt && !isAssistanceAllowed(attempt.lockedExamMode)) {
    return NextResponse.json({
      error: 'Assistance is blocked in locked IELTS exam mode.',
      blocked: IELTS_EXAM_ASSISTANCE_BLOCKS,
    }, { status: 403 })
  }
  return NextResponse.json({ message: 'Use the normal FluentPath modules for guided practice outside exam mode.' })
}
