import { describe, expect, test, vi } from 'vitest'

vi.mock('@/lib/auth', () => ({
  getCurrentUser: vi.fn(async () => null),
}))

vi.mock('@/lib/prisma', () => ({
  default: {
    userProfile: { upsert: vi.fn() },
    writingTask: { findFirst: vi.fn() },
    writingDraft: { findFirst: vi.fn() },
    writingSubmission: { create: vi.fn() },
    writingAssessment: { findFirst: vi.fn() },
  },
}))

vi.mock('@/lib/writing/writing-evaluator', () => ({
  evaluateWriting: vi.fn(),
}))

import { POST } from '@/app/api/writing/submit/route'

describe('writing submit route auth', () => {
  test('rejects unauthenticated submissions before touching writing data', async () => {
    const response = await POST(new Request('http://localhost/api/writing/submit', {
      method: 'POST',
      body: JSON.stringify({ taskId: 'task-1', plainText: 'This is my answer.' }),
    }))

    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toEqual({ error: 'Unauthorised' })
  })
})
