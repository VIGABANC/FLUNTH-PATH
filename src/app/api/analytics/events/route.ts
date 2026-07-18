import { NextResponse } from 'next/server'
import { ZodError } from 'zod'

import { getCurrentUser } from '@/lib/auth'
import { ingestLearningEvent } from '@/lib/analytics/events'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser().catch(() => null)
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
    const userId = user.id
    const payload = await req.json()
    const result = ingestLearningEvent(payload, userId)

    await persistLearningEvent(result.event, result.created).catch(() => undefined)

    return NextResponse.json({
      event: result.event,
      created: result.created,
      privacyNotice: 'Learning events are attributed server-side to the signed-in learner. Client-supplied user IDs are ignored.',
    }, { status: result.created ? 201 : 200 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid learning event', details: error.flatten() }, { status: 400 })
    }
    return NextResponse.json({ error: 'Could not ingest learning event' }, { status: 500 })
  }
}

async function persistLearningEvent(event: ReturnType<typeof ingestLearningEvent>['event'], created: boolean) {
  if (!created) return
  const client = prisma as any
  if (!client.learningEvent) return
  await client.learningEvent.upsert({
    where: { idempotencyKey: event.idempotencyKey },
    update: {},
    create: {
      id: event.id,
      userId: event.userId,
      eventType: event.eventType,
      module: event.module,
      sourceId: event.sourceId,
      sourceVersion: event.sourceVersion,
      occurredAt: new Date(event.occurredAt),
      durationSeconds: event.durationSeconds ?? null,
      score: event.score ?? null,
      skillTags: event.skillTags,
      conceptTags: event.conceptTags,
      metadata: event.metadata,
      idempotencyKey: event.idempotencyKey,
    },
  })
}
