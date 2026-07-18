import { calculateFullWritingMockBand } from '@/lib/writing/writing-evaluator'
import type { IeltsAnswerKey, IeltsAttemptResponse, IeltsConversionTable, IeltsMockResult, IeltsMockVersion, IeltsQuestion, IeltsSkillEstimate } from './types'

export function normalizeIeltsAnswer(value: string, key?: Pick<IeltsAnswerKey, 'caseSensitive' | 'ignorePunctuation'>) {
  const ignorePunctuation = key?.ignorePunctuation ?? true
  const caseSensitive = key?.caseSensitive ?? false
  let normalized = value.trim().replace(/\s+/g, ' ')
  if (ignorePunctuation) normalized = normalized.replace(/[.,!?;:"'()[\]{}]/g, '')
  return caseSensitive ? normalized : normalized.toLowerCase()
}

function wordCount(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length
}

function normalizeAny(value: unknown, key: IeltsAnswerKey): unknown {
  if (typeof value === 'string') return normalizeIeltsAnswer(value, key)
  if (Array.isArray(value)) return value.map(item => normalizeIeltsAnswer(String(item), key))
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [
      normalizeIeltsAnswer(k, key),
      normalizeIeltsAnswer(String(v), key),
    ]))
  }
  return value
}

export function scoreIeltsQuestion(question: IeltsQuestion, userAnswer: unknown) {
  const key = question.answerKey
  const maxWords = question.wordLimit ?? key.maxWords
  const flatUserAnswer = Array.isArray(userAnswer)
    ? userAnswer.join(' ')
    : typeof userAnswer === 'string'
      ? userAnswer
      : ''
  const wordLimitExceeded = !!maxWords && !!flatUserAnswer && wordCount(flatUserAnswer) > maxWords
  let isCorrect = false

  if (!wordLimitExceeded && key.kind === 'single') {
    const normalized = normalizeIeltsAnswer(String(userAnswer ?? ''), key)
    const accepted = [String(key.value), ...(key.accepted ?? [])].map(value => normalizeIeltsAnswer(value, key))
    isCorrect = accepted.includes(normalized)
  }

  if (!wordLimitExceeded && (key.kind === 'true_false_not_given' || key.kind === 'yes_no_not_given')) {
    const normalized = normalizeIeltsAnswer(String(userAnswer ?? ''), key).replace(/\s+/g, '_')
    const correct = normalizeIeltsAnswer(String(key.value), key).replace(/\s+/g, '_')
    isCorrect = normalized === correct
  }

  if (!wordLimitExceeded && key.kind === 'multiple') {
    const userValues = Array.isArray(userAnswer) ? userAnswer.map(String) : [String(userAnswer ?? '')]
    const normalizedUser = userValues.map(value => normalizeIeltsAnswer(value, key)).sort()
    const normalizedCorrect = (key.value as string[]).map(value => normalizeIeltsAnswer(value, key)).sort()
    isCorrect = normalizedUser.length === normalizedCorrect.length && normalizedUser.every((value, index) => value === normalizedCorrect[index])
  }

  if (!wordLimitExceeded && key.kind === 'ordered_blanks') {
    const userValues = Array.isArray(userAnswer) ? userAnswer.map(String) : []
    const correctValues = key.value as string[]
    isCorrect = userValues.length === correctValues.length && correctValues.every((correct, index) => {
      const normalized = normalizeIeltsAnswer(userValues[index] ?? '', key)
      const variants = key.variants?.[String(index)] ?? []
      return [correct, ...variants].map(value => normalizeIeltsAnswer(value, key)).includes(normalized)
    })
  }

  if (!wordLimitExceeded && key.kind === 'matching') {
    const userPairs = normalizeAny(userAnswer, key) as Record<string, string>
    const correctPairs = normalizeAny(key.value, key) as Record<string, string>
    isCorrect = Object.entries(correctPairs).every(([slot, value]) => userPairs?.[slot] === value)
  }

  return {
    questionId: question.id,
    isCorrect,
    earnedPoints: isCorrect ? question.points : 0,
    maxPoints: question.points,
    questionTypeTag: question.questionTypeTag,
    evidence: {
      normalizedUserAnswer: normalizeAny(userAnswer, key),
      normalizedCorrectAnswer: normalizeAny(key.value, key),
      wordLimitExceeded,
    },
  }
}

export function convertRawToBand(rawScore: number, table: IeltsConversionTable) {
  const rows = [...table.rows].sort((a, b) => a.minRaw - b.minRaw)
  const row = rows.find(candidate => rawScore >= candidate.minRaw && rawScore <= candidate.maxRaw)
  if (row) return row.band
  if (rows.length === 0) return null
  if (rawScore < rows[0].minRaw) return rows[0].band
  return rows[rows.length - 1].band
}

export function roundOverallBand(average: number) {
  const floor = Math.floor(average)
  const decimal = Number((average - floor).toFixed(4))
  if (decimal < 0.25) return floor
  if (decimal < 0.75) return floor + 0.5
  return floor + 1
}

export function calculateWritingPracticeBand(task1Band: number | null | undefined, task2Band: number | null | undefined) {
  if (typeof task1Band !== 'number' || typeof task2Band !== 'number') return null
  return calculateFullWritingMockBand(task1Band, task2Band)
}

export function calculateSpeakingPracticeBand(criteria: Array<{ bandOrLevelEstimate: number | string | null }>) {
  const bands = criteria.map(item => item.bandOrLevelEstimate).filter((value): value is number => typeof value === 'number')
  if (bands.length !== 4) return null
  return Math.round((bands.reduce((sum, band) => sum + band, 0) / 4) * 2) / 2
}

export function calculateOverallMockBand(skills: Array<{ skill: string; bandEstimate?: number | null }>) {
  const required = ['LISTENING', 'READING', 'WRITING', 'SPEAKING']
  const bands = required.map(skill => skills.find(item => item.skill === skill)?.bandEstimate)
  if (bands.some(band => typeof band !== 'number')) {
    return { overallBandEstimate: null, arithmetic: null }
  }
  const average = (bands as number[]).reduce((sum, band) => sum + band, 0) / 4
  return {
    overallBandEstimate: roundOverallBand(average),
    arithmetic: `(${(bands as number[]).join(' + ')}) / 4 = ${average.toFixed(2)} -> ${roundOverallBand(average)}`,
  }
}

export function scoreObjectiveSection(mock: IeltsMockVersion, skill: 'LISTENING' | 'READING', responses: IeltsAttemptResponse[]) {
  const section = mock.sections.find(item => item.skill === skill)
  if (!section) throw new Error(`${skill} section not found`)
  const responseMap = new Map(responses.map(response => [response.questionId, response]))
  const scored = section.questions.map(question => scoreIeltsQuestion(question, responseMap.get(question.id)?.value))
  const rawScore = scored.reduce((sum, item) => sum + item.earnedPoints, 0)
  const maxRawScore = scored.reduce((sum, item) => sum + item.maxPoints, 0)
  const table = mock.conversionTables.find(candidate => candidate.skill === skill)
  const bandEstimate = table ? convertRawToBand(rawScore, table) : null
  const byType = new Map<string, { correct: number; total: number }>()
  for (const item of scored) {
    const current = byType.get(item.questionTypeTag) ?? { correct: 0, total: 0 }
    current.total += 1
    if (item.isCorrect) current.correct += 1
    byType.set(item.questionTypeTag, current)
  }
  const confidence: 'low' | 'medium' | 'high' = maxRawScore >= 10 ? 'medium' : 'low'
  return {
    skill,
    rawScore,
    maxRawScore,
    bandEstimate,
    confidence,
    questionTypeBreakdown: [...byType.entries()].map(([type, value]) => ({ type, ...value })),
    scored,
  }
}

export function buildMockResult(options: {
  mock: IeltsMockVersion
  responses: IeltsAttemptResponse[]
  writingBands?: { task1?: number | null; task2?: number | null }
  speakingBand?: number | null
  elapsedSecondsBySkill?: Partial<Record<'LISTENING' | 'READING' | 'WRITING' | 'SPEAKING', number>>
}): IeltsMockResult {
  const listening = scoreObjectiveSection(options.mock, 'LISTENING', options.responses)
  const reading = scoreObjectiveSection(options.mock, 'READING', options.responses)
  const writingBand = calculateWritingPracticeBand(options.writingBands?.task1, options.writingBands?.task2)
  const skillEstimates: IeltsSkillEstimate[] = [
    {
      skill: 'LISTENING',
      status: 'complete',
      rawScore: listening.rawScore,
      maxRawScore: listening.maxRawScore,
      bandEstimate: listening.bandEstimate ?? undefined,
      confidence: listening.confidence,
      questionTypeBreakdown: listening.questionTypeBreakdown,
      timingIssue: timingIssue('LISTENING', options.elapsedSecondsBySkill?.LISTENING, 30),
    },
    {
      skill: 'READING',
      status: 'complete',
      rawScore: reading.rawScore,
      maxRawScore: reading.maxRawScore,
      bandEstimate: reading.bandEstimate ?? undefined,
      confidence: reading.confidence,
      questionTypeBreakdown: reading.questionTypeBreakdown,
      timingIssue: timingIssue('READING', options.elapsedSecondsBySkill?.READING, 60),
    },
    {
      skill: 'WRITING',
      status: writingBand === null ? 'needs_assessment' : 'complete',
      bandEstimate: writingBand ?? undefined,
      confidence: writingBand === null ? 'low' : 'medium',
      timingIssue: timingIssue('WRITING', options.elapsedSecondsBySkill?.WRITING, 60),
    },
    {
      skill: 'SPEAKING',
      status: typeof options.speakingBand === 'number' ? 'complete' : 'needs_assessment',
      bandEstimate: options.speakingBand ?? undefined,
      confidence: typeof options.speakingBand === 'number' ? 'medium' : 'low',
      timingIssue: timingIssue('SPEAKING', options.elapsedSecondsBySkill?.SPEAKING, 14),
    },
  ]
  const overall = calculateOverallMockBand(skillEstimates)
  const weakQuestionTypes = [...(listening.questionTypeBreakdown ?? []), ...(reading.questionTypeBreakdown ?? [])]
    .filter(item => item.correct < item.total)
    .map(item => item.type)
    .slice(0, 6)
  const timingIssues = skillEstimates.map(item => item.timingIssue).filter((issue): issue is string => Boolean(issue))
  return {
    mockSlug: options.mock.slug,
    testType: options.mock.testType,
    sectionEstimate: skillEstimates,
    overallBandEstimate: overall.overallBandEstimate,
    overallArithmetic: overall.arithmetic,
    confidence: skillEstimates.some(item => item.status !== 'complete') ? 'low' : 'medium',
    weakQuestionTypes,
    timingIssues,
    recommendedNextPractice: recommendedNextPractice(weakQuestionTypes, skillEstimates),
    readinessScore: calculateReadinessScore(skillEstimates, weakQuestionTypes, timingIssues),
    unofficialNotice: 'FluentPath is independent and every IELTS result here is an unofficial practice estimate.',
  }
}

function timingIssue(skill: string, elapsedSeconds: number | undefined, expectedMinutes: number) {
  if (!elapsedSeconds) return undefined
  const expected = expectedMinutes * 60
  if (elapsedSeconds > expected) return `${skill}: exceeded practice time by ${Math.ceil((elapsedSeconds - expected) / 60)} minute(s).`
  if (elapsedSeconds < expected * 0.45) return `${skill}: submitted unusually quickly; review accuracy before relying on the score.`
  return undefined
}

function recommendedNextPractice(weakTypes: string[], skills: IeltsSkillEstimate[]) {
  const missing = skills.filter(skill => skill.status !== 'complete').map(skill => `${skill.skill.toLowerCase()} assessment`)
  const types = weakTypes.slice(0, 3).map(type => `${type} drills`)
  return [...types, ...missing, 'one timed section test'].slice(0, 5)
}

function calculateReadinessScore(skills: IeltsSkillEstimate[], weakTypes: string[], timingIssues: string[]) {
  const completeSkills = skills.filter(skill => skill.status === 'complete').length
  const averageBand = skills
    .map(skill => skill.bandEstimate)
    .filter((band): band is number => typeof band === 'number')
    .reduce((sum, band, _index, bands) => sum + band / bands.length, 0)
  const coverage = completeSkills * 18
  const scoreSignal = Math.min(30, averageBand * 4)
  const penalties = weakTypes.length * 2 + timingIssues.length * 4
  return Math.max(0, Math.min(100, Math.round(coverage + scoreSignal - penalties)))
}
