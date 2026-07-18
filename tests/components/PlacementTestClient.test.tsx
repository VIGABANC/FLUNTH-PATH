import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { PlacementTestClient } from '@/app/(dashboard)/placement/test-client'
import { finishPlacement, submitAnswer } from '@/app/(dashboard)/placement/actions'

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}))

vi.mock('@/app/(dashboard)/placement/actions', () => ({
  finishPlacement: vi.fn(),
  submitAnswer: vi.fn(),
}))

const questions = [
  {
    id: 'placement-q1',
    skill: 'GRAMMAR',
    cefrLevel: 'A1',
    itemType: 'multiple_choice',
    conceptTags: ['be-present'],
    question: 'Choose the correct verb: She ____ a learner.',
    options: ['is', 'are', 'be'],
    orderIndex: 1,
  },
  {
    id: 'placement-q2',
    skill: 'VOCABULARY',
    cefrLevel: 'A2',
    itemType: 'multiple_choice',
    conceptTags: ['daily-life'],
    question: 'Choose the best word: I usually ____ breakfast at seven.',
    options: ['have', 'make', 'do'],
    orderIndex: 2,
  },
  {
    id: 'placement-q3',
    skill: 'READING',
    cefrLevel: 'B1',
    itemType: 'multiple_choice',
    conceptTags: ['main-idea'],
    question: 'What is the main idea of the short passage?',
    options: ['A routine changed', 'A ticket was lost', 'A shop closed'],
    orderIndex: 3,
  },
] as const

const placementQuestions = questions.map(question => ({
  ...question,
  conceptTags: [...question.conceptTags],
  options: [...question.options],
}))

beforeEach(() => {
  vi.mocked(submitAnswer).mockReset()
  vi.mocked(finishPlacement).mockReset()
})

describe('PlacementTestClient save and resume behavior', () => {
  test('resumes at the first unanswered question using saved response state', () => {
    render(
      <PlacementTestClient
        attemptId="attempt-1"
        questions={placementQuestions}
        answeredQuestionIds={['placement-q1']}
      />,
    )

    expect(screen.getByText('Progress: 33%')).toBeInTheDocument()
    expect(screen.getByText('1 of 3 answered')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: questions[1].question })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Question 1, answered' })).toBeInTheDocument()
    expect(screen.getByText((_content, element) => element?.textContent === '2 unanswered')).toBeInTheDocument()
  })

  test('keeps the local answer after an interrupted save and allows retry', async () => {
    vi.mocked(submitAnswer)
      .mockRejectedValueOnce(new Error('Could not save your answer. Check your connection and try again.'))
      .mockResolvedValueOnce({ success: true, alreadyAnswered: false })

    render(
      <PlacementTestClient
        attemptId="attempt-2"
        questions={placementQuestions}
        answeredQuestionIds={[]}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'is' }))
    await waitFor(() => expect(screen.getByRole('button', { name: /save and continue/i })).toBeEnabled())
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /save and continue/i }))
      await Promise.resolve()
    })

    expect(await screen.findByText(/Could not save your answer/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: questions[0].question })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /save and continue/i }))

    await waitFor(() => {
      expect(submitAnswer).toHaveBeenCalledTimes(2)
      expect(screen.getByRole('heading', { name: questions[1].question })).toBeInTheDocument()
    })
    expect(screen.getByText('1 of 3 answered')).toBeInTheDocument()
  })
})
