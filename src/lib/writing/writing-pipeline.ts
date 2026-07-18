import { createHash } from 'node:crypto'

import type { WritingAssessmentType } from './writing-schema'

type PracticeBand = NonNullable<WritingAssessmentType['taskPracticeBand']>

export type WritingTaskLike = {
  id: string
  version: number
  testType: string
  taskNumber: number | null
  prompt: string
  minimumWords: number | null
  groundTruthJson?: unknown
  requirementsJson?: unknown
}

export type WritingCriterionName =
  | 'task_achievement'
  | 'task_response'
  | 'coherence_cohesion'
  | 'lexical_resource'
  | 'grammatical_range_accuracy'

export type WritingPreflight = {
  rawWordCount: number
  effectiveWordCount: number
  minimumWordCount: number | null
  underlength: boolean
  severeUnderlength: boolean
  empty: boolean
  twentyWordsOrFewer: boolean
  primarilyEnglish: boolean
  connectedText: boolean
  listLikeResponse: boolean
  copiedPromptWordCount: number
  exactDuplicateSubmission: boolean
  taskDataAvailable: boolean
  eligibleForFullAssessment: boolean
  flags: string[]
}

const bandValues = new Set([
  0, 0.5,
  1, 1.5,
  2, 2.5,
  3, 3.5,
  4, 4.5,
  5, 5.5,
  6, 6.5,
  7, 7.5,
  8, 8.5,
  9,
])

export function createSubmissionHash(text: string) {
  return createHash('sha256').update(normaliseText(text), 'utf8').digest('hex')
}

export function normaliseText(text: string) {
  return text.replace(/\r\n/g, '\n').trim()
}

export function countWritingWords(text: string) {
  const matches = normaliseText(text).match(/[A-Za-z]+(?:[-'][A-Za-z]+)?|\d+(?:[.,]\d+)*/g)
  return matches?.length ?? 0
}

export function countParagraphs(text: string) {
  return normaliseText(text).split(/\n\s*\n+/).filter((paragraph) => paragraph.trim().length > 0).length
}

export function paragraphRanges(text: string) {
  const ranges: Array<{ start: number; end: number }> = []
  const paragraphRegex = /\S[\s\S]*?(?=\n\s*\n|$)/g
  let match: RegExpExecArray | null

  while ((match = paragraphRegex.exec(text)) !== null) {
    const raw = match[0]
    const leadingWhitespace = raw.match(/^\s*/)?.[0].length ?? 0
    const trailingWhitespace = raw.match(/\s*$/)?.[0].length ?? 0
    const start = match.index + leadingWhitespace
    const end = match.index + raw.length - trailingWhitespace
    if (end > start) ranges.push({ start, end })
  }

  return ranges
}

export function criterionNamesForTask(task: Pick<WritingTaskLike, 'testType' | 'taskNumber'>): WritingCriterionName[] {
  const firstCriterion = task.taskNumber === 2 ? 'task_response' : 'task_achievement'
  return [
    task.testType === 'general_english' ? 'task_achievement' : firstCriterion,
    'coherence_cohesion',
    'lexical_resource',
    'grammatical_range_accuracy',
  ]
}

export function taskComplianceType(task: Pick<WritingTaskLike, 'testType' | 'taskNumber'>) {
  if (task.testType === 'general_english') return 'general_english'
  if (task.taskNumber === 2) return 'task_2'
  if (task.testType === 'general_training') return 'general_task_1'
  return 'academic_task_1'
}

export function roundToHalfBand(value: number) {
  const rounded = Math.max(0, Math.min(9, Math.round(value * 2) / 2))
  return (bandValues.has(rounded) ? rounded : Math.round(rounded)) as PracticeBand
}

export function calculateTaskPracticeBand(criteria: WritingAssessmentType['criteria']) {
  if (criteria.length !== 4) return null
  const average = criteria.reduce((total, criterion) => total + criterion.band, 0) / 4
  return roundToHalfBand(average)
}

export function calculateFullWritingMockBand(task1Band: number, task2Band: number) {
  return roundToHalfBand((task1Band + (2 * task2Band)) / 3)
}

function promptFragments(prompt: string) {
  const sentences = prompt
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((part) => part.trim())
    .filter((part) => countWritingWords(part) >= 4)

  const chunks = prompt
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .reduce<string[]>((acc, _word, index, words) => {
      const chunk = words.slice(index, index + 8).join(' ')
      if (countWritingWords(chunk) >= 5) acc.push(chunk)
      return acc
    }, [])

  return [...new Set([...sentences, ...chunks])]
}

export function copiedPromptWordCount(prompt: string, response: string) {
  const responseLower = normaliseText(response).toLowerCase()
  return promptFragments(prompt).reduce((total, fragment) => {
    return responseLower.includes(fragment.toLowerCase()) ? total + countWritingWords(fragment) : total
  }, 0)
}

function primarilyEnglish(text: string) {
  const letters = normaliseText(text).match(/\p{L}/gu) ?? []
  if (letters.length === 0) return false
  const latinLetters = letters.filter((letter) => /[A-Za-z]/.test(letter)).length
  return latinLetters / letters.length >= 0.7
}

function listLikeResponse(text: string) {
  const lines = normaliseText(text).split('\n').map((line) => line.trim()).filter(Boolean)
  if (lines.length < 3) return false
  const bulletLines = lines.filter((line) => /^([-*•]|\d+[.)])\s+/.test(line)).length
  return bulletLines / lines.length >= 0.5
}

export function runWritingPreflight(
  task: WritingTaskLike,
  text: string,
  options: { exactDuplicateSubmission?: boolean } = {},
): WritingPreflight {
  const rawWordCount = countWritingWords(text)
  const copiedWords = copiedPromptWordCount(task.prompt, text)
  const effectiveWordCount = Math.max(0, rawWordCount - copiedWords)
  const paragraphs = countParagraphs(text)
  const empty = effectiveWordCount === 0
  const twentyWordsOrFewer = effectiveWordCount <= 20
  const connectedText = paragraphs > 0 && !listLikeResponse(text) && effectiveWordCount > 20
  const hasTaskData = task.testType !== 'academic' || task.taskNumber !== 1 || Boolean(task.groundTruthJson)
  const english = primarilyEnglish(text)
  const minimumWordCount = task.minimumWords ?? (task.taskNumber === 2 ? 250 : task.taskNumber === 1 ? 150 : null)
  const underlength = Boolean(minimumWordCount && effectiveWordCount < minimumWordCount)
  const flags: string[] = []

  if (empty) flags.push('EMPTY_RESPONSE')
  if (twentyWordsOrFewer) flags.push('TWENTY_WORDS_OR_FEWER')
  if (underlength) flags.push('UNDERLENGTH')
  if (!english) flags.push('NOT_PRIMARILY_ENGLISH')
  if (!connectedText) flags.push('NOT_CONNECTED_TEXT')
  if (copiedWords > 0) flags.push('COPIED_PROMPT_TEXT')
  if (options.exactDuplicateSubmission) flags.push('EXACT_DUPLICATE_SUBMISSION')
  if (!hasTaskData) flags.push('TASK_DATA_UNAVAILABLE')

  return {
    rawWordCount,
    effectiveWordCount,
    minimumWordCount,
    underlength,
    severeUnderlength: twentyWordsOrFewer,
    empty,
    twentyWordsOrFewer,
    primarilyEnglish: english,
    connectedText,
    listLikeResponse: listLikeResponse(text),
    copiedPromptWordCount: copiedWords,
    exactDuplicateSubmission: options.exactDuplicateSubmission ?? false,
    taskDataAvailable: hasTaskData,
    eligibleForFullAssessment: !empty && english && hasTaskData,
    flags,
  }
}

function validSpan(text: string, span: { start: number; end: number; text: string }) {
  return span.end > span.start && text.slice(span.start, span.end) === span.text
}

export function validateWritingAssessment(
  assessment: WritingAssessmentType,
  task: WritingTaskLike,
  submission: { id: string; submissionHash: string; plainTextSnapshot: string },
  preflight: WritingPreflight,
): WritingAssessmentType {
  const expectedCriteria = criterionNamesForTask(task)
  const criteria = expectedCriteria.map((criterionName) => {
    const fromModel = assessment.criteria.find((criterion) => criterion.criterion === criterionName)
    const fallback = assessment.criteria.find((criterion) => criterion.criterion !== 'task_achievement' && criterion.criterion !== 'task_response')

    return {
      ...(fromModel ?? fallback ?? assessment.criteria[0]),
      criterion: criterionName,
      evidence: (fromModel ?? fallback ?? assessment.criteria[0]).evidence.map((evidence) => ({
        ...evidence,
        spans: evidence.spans.filter((span) => validSpan(submission.plainTextSnapshot, span)),
      })),
    }
  }) as WritingAssessmentType['criteria']

  const filteredErrors = assessment.errors
    .filter((error) => validSpan(submission.plainTextSnapshot, error.span))
    .filter((error, index, errors) => {
      return errors.findIndex((candidate) => (
        candidate.span.start === error.span.start &&
        candidate.span.end === error.span.end &&
        candidate.category === error.category
      )) === index
    })
    .filter((error) => error.correction === null || error.correction !== error.original)
    .slice(0, 20)

  const taskPracticeBand = task.testType === 'general_english'
    ? null
    : preflight.twentyWordsOrFewer
      ? 1
      : calculateTaskPracticeBand(criteria)

  return {
    ...assessment,
    assessmentStatus: preflight.taskDataAvailable ? assessment.assessmentStatus : 'needs_task_data',
    assessmentType: task.testType === 'general_english' ? 'cefr_practice' : 'ielts_practice',
    taskId: task.id,
    taskVersion: task.version,
    submissionId: submission.id,
    submissionHash: submission.submissionHash,
    rubricVersion: task.testType === 'general_english' ? 'fluentpath_cefr_writing_v1' : 'ielts_public_criteria_2023',
    promptVersion: 'writing_phase6_v1',
    taskCompliance: {
      ...assessment.taskCompliance,
      taskType: taskComplianceType(task),
      rawWordCount: preflight.rawWordCount,
      effectiveWordCount: preflight.effectiveWordCount,
      minimumWordCount: preflight.minimumWordCount,
      underlength: preflight.underlength,
      connectedText: preflight.connectedText,
      primarilyEnglish: preflight.primarilyEnglish,
      copiedPromptWordCount: preflight.copiedPromptWordCount,
    },
    criteria,
    taskPracticeBand,
    confidence: preflight.twentyWordsOrFewer || preflight.underlength || !preflight.taskDataAvailable ? 'low' : assessment.confidence,
    errors: filteredErrors,
    reviewFlags: [...new Set([...assessment.reviewFlags, ...preflight.flags])].slice(0, 20),
    disclaimer: 'This is an AI-generated practice estimate, not an official IELTS result.',
  }
}
