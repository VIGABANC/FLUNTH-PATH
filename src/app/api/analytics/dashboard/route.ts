import { NextRequest, NextResponse } from 'next/server'

import { getCurrentUser } from '@/lib/auth'
import { buildAnalyticsDashboard } from '@/lib/analytics/dashboard'
import { importPersistedLearningEvents, listLearningEvents, seedDemoEvents } from '@/lib/analytics/events'
import type { LearningEvent } from '@/lib/analytics/types'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const user = await getCurrentUser().catch(() => null)
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const userId = user.id
  const rangeDays = clampRangeDays(Number(req.nextUrl.searchParams.get('rangeDays') ?? 28))
  const includeDemo = req.nextUrl.searchParams.get('demo') === '1'
  const persistedEvents = await readPersistedLearningEvents(userId).catch(() => [])
  if (persistedEvents.length) importPersistedLearningEvents(persistedEvents)
  if (includeDemo && !persistedEvents.length && !listLearningEvents(userId).length) seedDemoEvents(userId)
  const events = listLearningEvents(userId)
  const dashboard = buildAnalyticsDashboard(userId, events, rangeDays)

  return NextResponse.json({
    ...dashboard,
    evidenceCount: events.length,
    demoDataIncluded: includeDemo && events.some(event => event.metadata.generatedDemo === true),
    privacyNotice: 'Analytics use server-owned learner events and controlled aggregates. XP, CEFR, IELTS and readiness remain separate measurements.',
    unofficialNotice: 'FluentPath analytics and IELTS estimates are independent, unofficial practice guidance.',
  })
}

function clampRangeDays(value: number) {
  if (!Number.isFinite(value)) return 28
  return Math.min(365, Math.max(7, Math.trunc(value)))
}

async function readPersistedLearningEvents(userId: string): Promise<LearningEvent[]> {
  const client = prisma as unknown as {
    learningEvent?: {
      findMany: (args: {
        where: { userId: string }
        orderBy: { occurredAt: 'asc' }
        take: number
      }) => Promise<Array<{
        id: string
        userId: string
        eventType: LearningEvent['eventType']
        module: LearningEvent['module']
        sourceId: string
        sourceVersion: number
        occurredAt: Date
        durationSeconds: number | null
        score: number | null
        skillTags: string[]
        conceptTags: string[]
        metadata: Record<string, unknown>
        idempotencyKey: string
      }>>
    }
  }
  if (!client.learningEvent) return []
  const records = await client.learningEvent.findMany({
    where: { userId },
    orderBy: { occurredAt: 'asc' },
    take: 2000,
  })
  return records.map(record => ({
    ...record,
    occurredAt: record.occurredAt.toISOString(),
    durationSeconds: record.durationSeconds ?? undefined,
    score: record.score ?? undefined,
    metadata: record.metadata ?? {},
  }))
}
