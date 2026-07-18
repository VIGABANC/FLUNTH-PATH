import { z } from 'zod'

const AnswerKeySchema = z.object({
  kind: z.enum([
    'single',
    'multiple',
    'ordered_blanks',
    'matching',
    'true_false_not_given',
  ]),
  value: z.union([z.string(), z.array(z.string()), z.record(z.string(), z.string())]),
  accepted: z.array(z.string()).optional(),
  variants: z.record(z.string(), z.array(z.string())).optional(),
  caseSensitive: z.boolean().default(false),
  ignorePunctuation: z.boolean().default(true),
  maxWords: z.number().int().positive().optional(),
})

export type ListeningAnswerKey = z.infer<typeof AnswerKeySchema>

export type ListeningScoringQuestion = {
  id: string
  points: number
  answerKey: unknown
  wordLimit?: number | null
  explanation?: string | null
}

export type ListeningScoreResult = {
  isCorrect: boolean
  earnedPoints: number
  feedback: string
  evidence: {
    normalizedUserAnswer: unknown
    normalizedCorrectAnswer: unknown
    missedKeywords: string[]
    wordLimitExceeded: boolean
  }
}

export function normalizeListeningAnswer(value: string, options?: Pick<ListeningAnswerKey, 'caseSensitive' | 'ignorePunctuation'>) {
  const caseSensitive = options?.caseSensitive ?? false
  const ignorePunctuation = options?.ignorePunctuation ?? true
  let normalized = value.trim().replace(/\s+/g, ' ')
  if (ignorePunctuation) {
    normalized = normalized.replace(/[.,!?;:"'()[\]{}]/g, '')
  }
  return caseSensitive ? normalized : normalized.toLowerCase()
}

function normalizeAny(value: unknown, key: ListeningAnswerKey): unknown {
  if (typeof value === 'string') return normalizeListeningAnswer(value, key)
  if (Array.isArray(value)) return value.map(item => normalizeListeningAnswer(String(item), key))
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [
        normalizeListeningAnswer(k, key),
        normalizeListeningAnswer(String(v), key),
      ])
    )
  }
  return value
}

function acceptedValues(key: ListeningAnswerKey, slot?: string) {
  const base = Array.isArray(key.value) ? key.value : typeof key.value === 'string' ? [key.value] : []
  const variants = slot && key.variants?.[slot] ? key.variants[slot] : key.accepted ?? []
  return [...base, ...variants].map(value => normalizeListeningAnswer(value, key))
}

function wordCount(answer: string) {
  return answer.trim().split(/\s+/).filter(Boolean).length
}

export function scoreListeningQuestion(question: ListeningScoringQuestion, userAnswer: unknown): ListeningScoreResult {
  const parsed = AnswerKeySchema.parse(question.answerKey)
  const wordLimit = question.wordLimit ?? parsed.maxWords
  const flatUserAnswer = Array.isArray(userAnswer) ? userAnswer.join(' ') : typeof userAnswer === 'string' ? userAnswer : ''
  const wordLimitExceeded = !!wordLimit && flatUserAnswer ? wordCount(flatUserAnswer) > wordLimit : false
  let isCorrect = false

  if (!wordLimitExceeded && parsed.kind === 'single') {
    const normalized = normalizeListeningAnswer(String(userAnswer ?? ''), parsed)
    isCorrect = acceptedValues(parsed).includes(normalized)
  }

  if (!wordLimitExceeded && parsed.kind === 'true_false_not_given') {
    const normalized = normalizeListeningAnswer(String(userAnswer ?? ''), parsed).replace(/\s+/g, '_')
    const correct = normalizeListeningAnswer(String(parsed.value), parsed).replace(/\s+/g, '_')
    isCorrect = normalized === correct
  }

  if (!wordLimitExceeded && parsed.kind === 'multiple') {
    const userValues = Array.isArray(userAnswer) ? userAnswer.map(String) : [String(userAnswer ?? '')]
    const normalizedUser = userValues.map(value => normalizeListeningAnswer(value, parsed)).sort()
    const normalizedCorrect = (parsed.value as string[]).map(value => normalizeListeningAnswer(value, parsed)).sort()
    isCorrect = normalizedUser.length === normalizedCorrect.length && normalizedUser.every((value, i) => value === normalizedCorrect[i])
  }

  if (!wordLimitExceeded && parsed.kind === 'ordered_blanks') {
    const userValues = Array.isArray(userAnswer) ? userAnswer.map(String) : []
    const correctValues = parsed.value as string[]
    isCorrect = correctValues.length === userValues.length && correctValues.every((correct, i) => {
      const slot = String(i)
      const normalizedUser = normalizeListeningAnswer(userValues[i] ?? '', parsed)
      const normalizedAccepted = [
        normalizeListeningAnswer(correct, parsed),
        ...(parsed.variants?.[slot] ?? []).map(value => normalizeListeningAnswer(value, parsed)),
      ]
      return normalizedAccepted.includes(normalizedUser)
    })
  }

  if (!wordLimitExceeded && parsed.kind === 'matching') {
    const userPairs = normalizeAny(userAnswer, parsed) as Record<string, string>
    const correctPairs = normalizeAny(parsed.value, parsed) as Record<string, string>
    isCorrect = Object.entries(correctPairs).every(([key, value]) => userPairs?.[key] === value)
  }

  const normalizedUserAnswer = normalizeAny(userAnswer, parsed)
  const normalizedCorrectAnswer = normalizeAny(parsed.value, parsed)
  const correctText = Array.isArray(parsed.value) ? parsed.value.join(' ') : typeof parsed.value === 'string' ? parsed.value : Object.values(parsed.value).join(' ')
  const userText = Array.isArray(userAnswer) ? userAnswer.join(' ') : typeof userAnswer === 'string' ? userAnswer : JSON.stringify(userAnswer ?? {})
  const missedKeywords = correctText
    .split(/\s+/)
    .map(token => normalizeListeningAnswer(token, parsed))
    .filter(token => token.length > 3 && !normalizeListeningAnswer(userText, parsed).includes(token))
    .slice(0, 5)

  return {
    isCorrect,
    earnedPoints: isCorrect ? question.points : 0,
    feedback: wordLimitExceeded
      ? `Answer exceeds the ${wordLimit}-word limit.`
      : isCorrect
        ? 'Correct.'
        : question.explanation ?? 'Review the transcript segment and listen again.',
    evidence: {
      normalizedUserAnswer,
      normalizedCorrectAnswer,
      missedKeywords,
      wordLimitExceeded,
    },
  }
}

export function calculateListeningAttemptScore(results: Array<{ earnedPoints: number; points: number }>) {
  const earned = results.reduce((sum, item) => sum + item.earnedPoints, 0)
  const max = results.reduce((sum, item) => sum + item.points, 0)
  return {
    earned,
    max,
    percentage: max > 0 ? Math.round((earned / max) * 100) : null,
  }
}
