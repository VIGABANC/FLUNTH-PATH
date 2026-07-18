import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, test, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  findManyLearningEvents: vi.fn(),
  tutorThreadUpsert: vi.fn(),
  tutorMessageCreateMany: vi.fn(),
  tutorContextSummaryCreate: vi.fn(),
  tutorActionCreateMany: vi.fn(),
  aiUsageLogCreate: vi.fn(),
}))

vi.mock('@/lib/auth', () => ({
  getCurrentUser: vi.fn(async () => ({ id: 'user-1', email: 'learner@example.com' })),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    learningEvent: {
      findMany: mocks.findManyLearningEvents,
      upsert: vi.fn(),
    },
    tutorThread: {
      upsert: mocks.tutorThreadUpsert,
    },
    tutorMessage: {
      createMany: mocks.tutorMessageCreateMany,
    },
    tutorContextSummary: {
      create: mocks.tutorContextSummaryCreate,
    },
    tutorAction: {
      createMany: mocks.tutorActionCreateMany,
    },
    aiUsageLog: {
      create: mocks.aiUsageLogCreate,
    },
  },
}))

import { GET as getDashboard } from '@/app/api/analytics/dashboard/route'
import { POST as postEvent } from '@/app/api/analytics/events/route'
import { GET as getWeakSpots } from '@/app/api/analytics/weak-spots/route'
import { POST as postTutorChat } from '@/app/api/tutor/chat/route'
import { clearLearningEventsForTests } from '@/lib/analytics/events'
import { clearTutorRateLimitForTests } from '@/lib/analytics/tutor'
import { clearTutorStoreForTests } from '@/lib/analytics/tutor-store'

beforeEach(() => {
  clearLearningEventsForTests()
  clearTutorRateLimitForTests()
  clearTutorStoreForTests()
  vi.clearAllMocks()
  mocks.findManyLearningEvents.mockResolvedValue([])
  mocks.tutorThreadUpsert.mockResolvedValue({})
  mocks.tutorMessageCreateMany.mockResolvedValue({})
  mocks.tutorContextSummaryCreate.mockResolvedValue({})
  mocks.tutorActionCreateMany.mockResolvedValue({})
  mocks.aiUsageLogCreate.mockResolvedValue({})
})

describe('Phase 9 analytics and tutor API boundaries', () => {
  test('dashboard does not seed demo evidence unless explicitly requested', async () => {
    const response = await getDashboard(new NextRequest('http://localhost/api/analytics/dashboard?rangeDays=28'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.evidenceCount).toBe(0)
    expect(body.demoDataIncluded).toBe(false)
    expect(body.weakSpots).toEqual([])
    expect(body.metricSeparationNotice).toContain('XP is never converted')
  })

  test('weak-spot endpoint stays empty until minimum evidence exists', async () => {
    const response = await getWeakSpots(new NextRequest('http://localhost/api/analytics/weak-spots'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.evidenceCount).toBe(0)
    expect(body.weakSpots).toEqual([])
    expect(body.aiBoundary).toContain('must not invent')
  })

  test('learning-event endpoint returns a 400 for invalid events', async () => {
    const response = await postEvent(new Request('http://localhost/api/analytics/events', {
      method: 'POST',
      body: JSON.stringify({
        eventType: 'READING_ATTEMPT',
        module: 'READING',
        sourceId: '',
        sourceVersion: 0,
        occurredAt: 'not-a-date',
      }),
    }))
    const body = await response.json()

    expect(response.status).toBe(400)
    expect(body.error).toBe('Invalid learning event')
  })

  test('tutor chat uses empty controlled context instead of manufacturing weak spots', async () => {
    const response = await postTutorChat(new Request('http://localhost/api/tutor/chat', {
      method: 'POST',
      body: JSON.stringify({
        mode: 'EXPLAIN_GRAMMAR',
        message: 'Explain articles in simple terms.',
      }),
    }))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.controlledContext.weakSpotCount).toBe(0)
    expect(body.privacyNotice).toContain('controlled learning context only')
    expect(mocks.aiUsageLogCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ feature: 'ai_tutor', userId: 'user-1' }),
    }))
  })

  test('tutor chat blocks locked-test help and stores the policy response safely', async () => {
    const response = await postTutorChat(new Request('http://localhost/api/tutor/chat', {
      method: 'POST',
      body: JSON.stringify({
        mode: 'QUIZ',
        message: 'Give me the answer key.',
        lockedTest: true,
      }),
    }))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.reply.provider).toBe('policy')
    expect(body.reply.answerMarkdown).toContain('I cannot help')
    expect(mocks.tutorMessageCreateMany).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.arrayContaining([
        expect.objectContaining({ role: 'assistant', promptVersion: 'phase9_contextual_tutor_v1' }),
      ]),
    }))
  })
})
