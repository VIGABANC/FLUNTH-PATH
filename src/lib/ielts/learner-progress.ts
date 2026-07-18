import crypto from 'crypto'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import type { IeltsMockResult } from './types'
import type { StoredIeltsAttempt } from './attempt-store'

const UNOFFICIAL_NOTICE = 'IELTS analytics are FluentPath unofficial practice signals and are not official IELTS scores.'

export async function recordIeltsLearnerProgress(attempt: StoredIeltsAttempt, result: IeltsMockResult) {
  const idempotencyKey = crypto.createHash('sha256')
    .update(['ielts-test-submission', attempt.userId, attempt.id, attempt.submittedAt ?? 'submitted'].join('|'))
    .digest('hex')

  const existingEvent = await prisma.learningEvent.findUnique({ where: { idempotencyKey } }).catch(() => null)
  const event = existingEvent ?? await prisma.learningEvent.create({
    data: {
      userId: attempt.userId,
      eventType: 'IELTS_TEST',
      module: 'IELTS',
      sourceId: attempt.id,
      sourceVersion: 1,
      idempotencyKey,
      occurredAt: new Date(attempt.submittedAt ?? new Date().toISOString()),
      durationSeconds: activeDurationSeconds(attempt),
      score: result.readinessScore,
      skillTags: ['ielts', result.testType.toLowerCase()],
      conceptTags: [...new Set(result.weakQuestionTypes.map(type => type.toLowerCase().replace(/\s+/g, '_')))],
      metadata: json({
        mockSlug: result.mockSlug,
        testType: result.testType,
        overallBandEstimate: result.overallBandEstimate,
        readinessScore: result.readinessScore,
        confidence: result.confidence,
        unofficialNotice: UNOFFICIAL_NOTICE,
      }),
    },
  })

  await ensureReadinessSnapshot(attempt, result)
  await ensureWeakSpots(attempt, result, event.id)
  await ensureDailyPlan(attempt, result)

  return {
    learningEventId: event.id,
    createdLearningEvent: !existingEvent,
    unofficialNotice: UNOFFICIAL_NOTICE,
  }
}

async function ensureReadinessSnapshot(attempt: StoredIeltsAttempt, result: IeltsMockResult) {
  const existing = await prisma.ieltsReadinessSnapshot.findFirst({
    where: {
      userId: attempt.userId,
      testType: result.testType,
      snapshotJson: { path: ['attemptId'], equals: attempt.id },
    },
  }).catch(() => null)
  if (existing) return existing

  return prisma.ieltsReadinessSnapshot.create({
    data: {
      userId: attempt.userId,
      testType: result.testType,
      readinessScore: result.readinessScore,
      latestOverallBand: result.overallBandEstimate,
      weakQuestionTypes: result.weakQuestionTypes,
      timingIssues: result.timingIssues,
      recommendedNextPractice: result.recommendedNextPractice,
      snapshotJson: json({
        attemptId: attempt.id,
        mockSlug: result.mockSlug,
        sectionEstimate: result.sectionEstimate,
        confidence: result.confidence,
        unofficialNotice: UNOFFICIAL_NOTICE,
      }),
    },
  })
}

async function ensureWeakSpots(attempt: StoredIeltsAttempt, result: IeltsMockResult, eventId: string) {
  const weakTypes = result.weakQuestionTypes.slice(0, 6)
  for (const type of weakTypes) {
    const existing = await prisma.weakSpot.findFirst({
      where: {
        userId: attempt.userId,
        skill: 'IELTS',
        conceptId: ieltsConceptId(type),
        status: 'active',
        sourceEventIds: { has: eventId },
      },
    }).catch(() => null)
    if (existing) continue
    await prisma.weakSpot.create({
      data: {
        userId: attempt.userId,
        skill: 'IELTS',
        conceptId: ieltsConceptId(type),
        severity: result.readinessScore < 45 ? 'HIGH' : result.readinessScore < 65 ? 'MEDIUM' : 'LOW',
        confidence: result.confidence,
        evidenceCount: 1,
        recentTrend: 'STABLE',
        reasons: [`Missed or uncertain responses in ${type}.`],
        recommendedActions: [`Complete focused ${type} drills.`, 'Review answer format and word limits before the next timed attempt.'],
        relatedLessons: json([{
          id: `ielts-${ieltsConceptId(type)}`,
          title: `${type} strategy review`,
          href: `/ielts?focus=${encodeURIComponent(type)}`,
        }]),
        sourceEventIds: [eventId],
      },
    })
  }
}

async function ensureDailyPlan(attempt: StoredIeltsAttempt, result: IeltsMockResult) {
  const date = startOfUtcDay(new Date(Date.now() + 24 * 60 * 60 * 1000))
  const tasks = result.recommendedNextPractice.slice(0, 5).map((title, index) => ({
    type: 'ielts_practice',
    referenceId: `${attempt.id}-${index + 1}`,
    title,
    estimatedMinutes: index === 0 ? 25 : 15,
    done: false,
    source: 'phase11_ielts_progress',
  }))
  if (!tasks.length) return null

  return prisma.dailyPlan.upsert({
    where: { userId_date: { userId: attempt.userId, date } },
    update: {
      tasks: json(tasks),
    },
    create: {
      userId: attempt.userId,
      date,
      tasks: json(tasks),
      xpEarned: 0,
    },
  }).catch(() => null)
}

function activeDurationSeconds(attempt: StoredIeltsAttempt) {
  const started = new Date(attempt.startedAt).getTime()
  const submitted = new Date(attempt.submittedAt ?? Date.now()).getTime()
  if (!Number.isFinite(started) || !Number.isFinite(submitted) || submitted <= started) return undefined
  return Math.min(Math.round((submitted - started) / 1000), 45 * 60)
}

function ieltsConceptId(type: string) {
  return type.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '')
}

function startOfUtcDay(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
}

function json(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue
}
