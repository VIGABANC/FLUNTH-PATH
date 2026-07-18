import { NextResponse } from 'next/server'

import { getCurrentUser } from '@/lib/auth'
import { getTutorCostLog } from '@/lib/analytics/tutor'
import { deleteTutorHistory } from '@/lib/analytics/tutor-store'

export async function GET() {
  const user = await getCurrentUser().catch(() => null)
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const userId = user.id
  return NextResponse.json({
    controls: [
      'Delete tutor conversation history',
      'Use controlled learning context only',
      'Exclude unrelated personal data',
      'Block locked-test answer requests',
      'Log AI provider, prompt version, token estimate and cost estimate',
    ],
    costLog: getTutorCostLog(userId),
    promptPolicy: 'Tutor prompts include current level, goals, selected lesson, approved weak spots and mistake summaries only.',
  })
}

export async function DELETE() {
  const user = await getCurrentUser().catch(() => null)
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const userId = user.id
  const deleted = deleteTutorHistory(userId)
  return NextResponse.json({ deleted, message: 'Tutor history deleted for this learner.' })
}
