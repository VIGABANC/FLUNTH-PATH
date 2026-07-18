export type ReadingOptionForScoring = {
  id: string
  text: string
  isCorrect: boolean
  distractorRationale?: string | null
}

export type ReadingQuestionForScoring = {
  explanation?: string | null
  options: ReadingOptionForScoring[]
}

export function normaliseShortAnswer(value: string) {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}'\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function scoreReadingAnswer(
  question: ReadingQuestionForScoring,
  input: { selectedOptionId?: string; textAnswer?: string },
) {
  let isCorrect = false
  let feedback = question.explanation ?? ''

  if (input.selectedOptionId) {
    const option = question.options.find((candidate) => candidate.id === input.selectedOptionId)
    isCorrect = option?.isCorrect ?? false
    if (!isCorrect && option?.distractorRationale) {
      feedback = question.explanation
        ? `${option.distractorRationale} - ${question.explanation}`
        : option.distractorRationale
    }
  } else if (input.textAnswer) {
    const userNorm = normaliseShortAnswer(input.textAnswer)
    const accepted = question.options.filter((option) => option.isCorrect).map((option) => normaliseShortAnswer(option.text))
    isCorrect = accepted.some((answer) => answer === userNorm)
  }

  return { isCorrect, feedback }
}

export function calculateReadingPercent(correct: number, total: number) {
  return total > 0 ? Math.round((correct / total) * 100) : null
}
