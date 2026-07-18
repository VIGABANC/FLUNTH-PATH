import { describe, expect, test, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  findFirst: vi.fn(),
  update: vi.fn(),
  findUniqueAssessment: vi.fn(),
  evaluateSpeaking: vi.fn(),
}))

vi.mock('@/lib/auth', () => ({
  getCurrentUser: vi.fn(async () => ({ id: 'user-1', email: 'learner@example.com' })),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    speakingSubmission: {
      findFirst: mocks.findFirst,
      update: mocks.update,
    },
    speakingAssessment: {
      findUnique: mocks.findUniqueAssessment,
    },
  },
}))

vi.mock('@/lib/speaking/speaking-evaluator', () => ({
  evaluateSpeaking: mocks.evaluateSpeaking,
}))

import { POST as assessSpeaking } from '@/app/api/speaking/submissions/[id]/assess/route'

describe('Phase 7 speaking route safeguards', () => {
  test('does not trust the browser to mark transcript-only submissions as audio analysed', async () => {
    mocks.findFirst.mockResolvedValueOnce({
      id: 'submission-1',
      userId: 'user-1',
      audioAssetId: null,
    })
    mocks.update.mockResolvedValueOnce({})
    mocks.evaluateSpeaking.mockResolvedValueOnce({ success: true, assessmentId: 'assessment-1' })
    mocks.findUniqueAssessment.mockResolvedValueOnce({
      id: 'assessment-1',
      assessmentJson: { pronunciationAssessed: false },
    })

    const response = await assessSpeaking(
      new Request('http://localhost/api/speaking/submissions/submission-1/assess', {
        method: 'POST',
        body: JSON.stringify({
          transcriptOverride: 'I enjoy learning English because it helps me speak at work.',
          audioAnalysed: true,
          audioQuality: 'good',
        }),
      }) as any,
      { params: Promise.resolve({ id: 'submission-1' }) },
    )

    expect(response.status).toBe(200)
    expect(mocks.evaluateSpeaking).toHaveBeenCalledWith(expect.objectContaining({
      submissionId: 'submission-1',
      audioAnalysed: false,
      audioQuality: 'usable',
    }))
  })
})
