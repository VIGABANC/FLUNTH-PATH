import { describe, expect, test, vi } from 'vitest'

vi.mock('@/lib/auth', () => ({
  getCurrentUser: vi.fn(async () => null),
}))

vi.mock('@/lib/user-profile', () => ({
  ensureUserProfile: vi.fn(),
}))

vi.mock('@/lib/ielts/attempt-store', async () => {
  const actual = await vi.importActual<typeof import('@/lib/ielts/attempt-store')>('@/lib/ielts/attempt-store')
  return {
    ...actual,
    createPersistedAttempt: vi.fn(),
    findActivePersistedAttempt: vi.fn(),
    getPersistedAttempt: vi.fn(),
    autosavePersistedAttempt: vi.fn(),
    submitPersistedAttempt: vi.fn(),
    listPersistedResults: vi.fn(),
  }
})

import { POST as startAttempt } from '@/app/api/ielts/attempts/route'
import { getCurrentUser } from '@/lib/auth'
import { createPersistedAttempt, findActivePersistedAttempt } from '@/lib/ielts/attempt-store'

describe('IELTS attempt route auth', () => {
  test('rejects anonymous IELTS attempt starts', async () => {
    const response = await startAttempt(new Request('http://localhost/api/ielts/attempts', {
      method: 'POST',
      body: JSON.stringify({
        mockSlug: 'academic-mock-1',
        mode: 'full_mock',
        lockedExamMode: true,
      }),
    }) as never)

    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toEqual({ error: 'Unauthorised' })
  })

  test('resumes an existing active locked attempt instead of creating a duplicate', async () => {
    vi.mocked(getCurrentUser).mockResolvedValueOnce({ id: 'user-1', email: 'learner@example.com' } as any)
    vi.mocked(findActivePersistedAttempt).mockResolvedValueOnce({
      id: 'attempt-1',
      userId: 'user-1',
      mockSlug: 'academic-mock-1',
      testType: 'ACADEMIC',
      mode: 'full_mock',
      lockedExamMode: true,
      startedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      status: 'in_progress',
      responses: [{ questionId: 'l1', value: 'R48', flagged: true }],
      flaggedQuestionIds: ['l1'],
      networkEvents: [],
      clientState: { activeIndex: 2 },
    })

    const response = await startAttempt(new Request('http://localhost/api/ielts/attempts', {
      method: 'POST',
      body: JSON.stringify({
        mockSlug: 'academic-mock-1',
        mode: 'full_mock',
        lockedExamMode: true,
      }),
    }) as never)

    expect(response.status).toBe(200)
    await expect(response.json()).resolves.toEqual(expect.objectContaining({
      resumed: true,
      attempt: expect.objectContaining({ id: 'attempt-1', responses: [{ questionId: 'l1', value: 'R48', flagged: true }] }),
    }))
    expect(createPersistedAttempt).not.toHaveBeenCalled()
  })
})
