import { beforeEach, describe, expect, test, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  autosavePersistedAttempt: vi.fn(),
  getPersistedAttempt: vi.fn(),
  submitPersistedAttempt: vi.fn(),
  recordIeltsLearnerProgress: vi.fn(),
}))

vi.mock('@/lib/auth', () => ({
  getCurrentUser: vi.fn(async () => ({ id: 'user-1', email: 'learner@example.com' })),
}))

vi.mock('@/lib/ielts/attempt-store', () => ({
  autosavePersistedAttempt: mocks.autosavePersistedAttempt,
  getPersistedAttempt: mocks.getPersistedAttempt,
  submitPersistedAttempt: mocks.submitPersistedAttempt,
}))

vi.mock('@/lib/ielts/learner-progress', () => ({
  recordIeltsLearnerProgress: mocks.recordIeltsLearnerProgress,
}))

import { POST as submitAttempt } from '@/app/api/ielts/attempts/[id]/submit/route'

describe('Phase 8 IELTS route safeguards', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('rejects browser-supplied Writing/Speaking scores in locked exam mode', async () => {
    mocks.autosavePersistedAttempt.mockResolvedValueOnce({
      id: 'attempt-1',
      userId: 'user-1',
      mockSlug: 'academic-mock-1',
      testType: 'ACADEMIC',
      lockedExamMode: true,
      status: 'in_progress',
      responses: [],
      flaggedQuestionIds: [],
      networkEvents: [],
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    })

    const response = await submitAttempt(
      new Request('http://localhost/api/ielts/attempts/attempt-1/submit', {
        method: 'POST',
        body: JSON.stringify({
          responses: [],
          writingBands: { task1: 9, task2: 9 },
          speakingBand: 9,
        }),
      }) as any,
      { params: Promise.resolve({ id: 'attempt-1' }) },
    )

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toEqual({
      error: 'Locked IELTS exam mode does not accept browser-supplied Writing or Speaking scores.',
    })
    expect(mocks.submitPersistedAttempt).not.toHaveBeenCalled()
  })

  test('records learner progress after a server-scored submission', async () => {
    const submittedAt = new Date().toISOString()
    const attempt = {
      id: 'attempt-2',
      userId: 'user-1',
      mockSlug: 'academic-mock-1',
      testType: 'ACADEMIC',
      lockedExamMode: false,
      status: 'in_progress',
      responses: [],
      flaggedQuestionIds: [],
      networkEvents: [],
      startedAt: new Date(Date.now() - 60_000).toISOString(),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      mode: 'full_mock',
    }
    const submitted = { ...attempt, status: 'submitted', submittedAt }
    mocks.autosavePersistedAttempt.mockResolvedValueOnce(attempt)
    mocks.submitPersistedAttempt.mockResolvedValueOnce(submitted)
    mocks.recordIeltsLearnerProgress.mockResolvedValueOnce({
      learningEventId: 'event-1',
      createdLearningEvent: true,
      unofficialNotice: 'IELTS analytics are FluentPath unofficial practice signals.',
    })

    const response = await submitAttempt(
      new Request('http://localhost/api/ielts/attempts/attempt-2/submit', {
        method: 'POST',
        body: JSON.stringify({ responses: [] }),
      }) as any,
      { params: Promise.resolve({ id: 'attempt-2' }) },
    )

    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.learnerProgress).toMatchObject({ learningEventId: 'event-1', createdLearningEvent: true })
    expect(mocks.recordIeltsLearnerProgress).toHaveBeenCalledWith(submitted, expect.objectContaining({
      mockSlug: 'academic-mock-1',
      unofficialNotice: expect.stringMatching(/unofficial/i),
    }))
  })
})
