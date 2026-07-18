import { NextRequest, NextResponse } from 'next/server'

import { getCurrentUser } from '@/lib/auth'
import { listLearningEvents, seedDemoEvents } from '@/lib/analytics/events'
import { detectWeakSpots } from '@/lib/analytics/weak-spots'

export async function GET(req: NextRequest) {
  const user = await getCurrentUser().catch(() => null)
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const userId = user.id
  if (req.nextUrl.searchParams.get('demo') === '1' && !listLearningEvents(userId).length) {
    seedDemoEvents(userId)
  }
  const events = listLearningEvents(userId)
  const weakSpots = detectWeakSpots(events, userId)

  return NextResponse.json({
    weakSpots,
    evidenceCount: events.length,
    rule: 'Weak spots require minimum evidence and are calculated from recent performance, repeated errors, mastery regression, review failures, skill tags and concept tags.',
    aiBoundary: 'AI may explain these calculated weak spots, but it must not invent a diagnosis.',
  })
}
