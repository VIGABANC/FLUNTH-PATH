import type { Question } from '@prisma/client'

export type GrammarAnswerInput = {
  questionId: string
  userAnswer: string
}

export type GrammarQuestionForScoring = Question & {
  options: Array<{ text: string; isCorrect: boolean }>
  acceptedAnswers: Array<{ answerText: string; caseSensitive: boolean }>
  exercise: { type: string; block: string; isGraded: boolean }
}

export type GrammarQuestionScore = {
  questionId: string
  userAnswer: string
  isCorrect: boolean
  isPartialCredit: boolean
  correctedAnswer: string | null
  ruleMatched: string | null
  errorCategory: string | null
  explanation: string | null
  score: number
  maxScore: number
}

export type GrammarAttemptScore = {
  phase: 'DIAGNOSTIC' | 'PRACTICE' | 'CHECKPOINT'
  score: number
  maxScore: number
  percent: number
  passed: boolean
  productionDone: boolean
  criticalErrorCount: number
  feedback: GrammarQuestionScore[]
}

function normalize(value: string) {
  return value
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.?!]+$/g, '')
    .toLowerCase()
}

export function scoreGrammarQuestion(question: GrammarQuestionForScoring, answer: string): GrammarQuestionScore {
  const userAnswer = answer.trim()
  const exerciseType = question.exercise.type
  const isFreeProduction = exerciseType === 'FREE_PRODUCTION'

  if (isFreeProduction) {
    return {
      questionId: question.id,
      userAnswer,
      isCorrect: false,
      isPartialCredit: true,
      correctedAnswer: null,
      ruleMatched: 'open-production',
      errorCategory: null,
      explanation: 'Open production is reviewed separately and does not expose an answer key.',
      score: 0,
      maxScore: 0,
    }
  }

  const correctOptions = question.options.filter((option) => option.isCorrect).map((option) => option.text)
  const accepted = question.acceptedAnswers.map((candidate) => candidate.answerText)
  const candidates = [...correctOptions, ...accepted]
  const isCorrect = candidates.some((candidate) => normalize(candidate) === normalize(userAnswer))

  return {
    questionId: question.id,
    userAnswer,
    isCorrect,
    isPartialCredit: false,
    correctedAnswer: isCorrect ? null : candidates[0] ?? null,
    ruleMatched: question.exercise.block.toLowerCase().replace(/_/g, '-'),
    errorCategory: isCorrect ? null : inferErrorCategory(question.prompt),
    explanation: question.explanation,
    score: isCorrect ? 1 : 0,
    maxScore: question.exercise.isGraded ? 1 : 0,
  }
}

export function scoreGrammarAttempt(
  phase: 'DIAGNOSTIC' | 'PRACTICE' | 'CHECKPOINT',
  questions: GrammarQuestionForScoring[],
  answers: GrammarAnswerInput[],
): GrammarAttemptScore {
  const answerMap = new Map(answers.map((answer) => [answer.questionId, answer.userAnswer]))
  const scored = questions
    .filter((question) => answerMap.has(question.id))
    .map((question) => scoreGrammarQuestion(question, answerMap.get(question.id) ?? ''))
  const fixedScores = scored.filter((entry) => entry.maxScore > 0)
  const score = fixedScores.reduce((total, entry) => total + entry.score, 0)
  const maxScore = fixedScores.reduce((total, entry) => total + entry.maxScore, 0)
  const percent = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0
  const criticalErrorCount = fixedScores.filter((entry) => !entry.isCorrect).length

  return {
    phase,
    score,
    maxScore,
    percent,
    passed: phase === 'CHECKPOINT' ? percent >= 80 : percent >= 60,
    productionDone: scored.some((entry) => entry.ruleMatched === 'open-production' && entry.userAnswer.length > 0),
    criticalErrorCount,
    feedback: scored,
  }
}

export function nextReviewDate(percent: number, now = new Date()) {
  const days = percent >= 90 ? 7 : percent >= 80 ? 3 : 1
  return new Date(now.getTime() + days * 24 * 60 * 60 * 1000)
}

function inferErrorCategory(prompt: string) {
  const lower = prompt.toLowerCase()
  if (lower.includes('article') || lower.includes(' a ') || lower.includes(' an ') || lower.includes(' the ')) return 'ARTICLE'
  if (lower.includes('word order') || lower.includes('sentence')) return 'WORD_ORDER'
  if (lower.includes('is') || lower.includes('are') || lower.includes('am')) return 'AGREEMENT'
  if (lower.includes('question') || lower.includes('negative')) return 'FORM'
  return 'GRAMMAR'
}
