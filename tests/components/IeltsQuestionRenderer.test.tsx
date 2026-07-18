import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { QuestionRenderer } from '@/components/ielts/QuestionRenderer'
import type { IeltsQuestion } from '@/lib/ielts/types'

function question(overrides: Partial<IeltsQuestion>): Omit<IeltsQuestion, 'answerKey'> {
  return {
    id: 'q1',
    number: 1,
    skill: 'LISTENING',
    type: 'MULTIPLE_CHOICE',
    prompt: 'Choose the best answer.',
    instructions: 'Choose ONE answer.',
    points: 1,
    questionTypeTag: 'multiple choice',
    ...overrides,
  }
}

describe('IELTS question renderer', () => {
  test('renders multiple-answer questions with checkboxes', () => {
    const onChange = vi.fn()
    render(
      <QuestionRenderer
        question={question({
          type: 'MULTIPLE_CHOICE_MULTIPLE',
          instructions: 'Choose TWO answers.',
          options: [
            { value: 'A', label: 'A quiet workspace' },
            { value: 'B', label: 'A printed timetable' },
            { value: 'C', label: 'A guided tour' },
          ],
        })}
        value={['A']}
        onChange={onChange}
      />
    )

    expect(screen.getByRole('checkbox', { name: /A quiet workspace/i })).toBeChecked()
    fireEvent.click(screen.getByRole('checkbox', { name: /A printed timetable/i }))
    expect(onChange).toHaveBeenCalledWith(['A', 'B'])
  })

  test('renders explicit map labelling questions with accessible image context', () => {
    const onChange = vi.fn()
    render(
      <QuestionRenderer
        question={question({
          type: 'MAP_LABELLING',
          prompt: 'Label the seminar room.',
          imageData: {
            title: 'Campus map',
            landmarks: ['Entrance on the south side', 'Library near the north wall'],
            labels: [
              { id: 'A', x: 20, y: 20 },
              { id: 'B', x: 60, y: 40 },
            ],
          },
        })}
        value=""
        onChange={onChange}
      />
    )

    expect(screen.getByRole('img', { name: /Campus map/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'B' }))
    expect(onChange).toHaveBeenCalledWith('B')
  })
})
