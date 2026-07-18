import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getPersistedAttempt } from '@/lib/ielts/attempt-store'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ attemptId: string }> }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const { attemptId } = await params
  const attempt = await getPersistedAttempt(attemptId, user.id)
  if (!attempt || !attempt.result) {
    return NextResponse.json({ error: 'IELTS result not found' }, { status: 404 })
  }
  return NextResponse.json({
    attempt: {
      id: attempt.id,
      mockSlug: attempt.mockSlug,
      testType: attempt.testType,
      submittedAt: attempt.submittedAt,
      status: attempt.status,
    },
    result: attempt.result,
  })
}
