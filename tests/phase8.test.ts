import { describe, expect, test } from 'vitest'
import { PHASE8_MOCKS, PHASE8_QUESTION_TYPES, stripAnswerKeys } from '@/lib/ielts/phase8-content'
import { createAttempt } from '@/lib/ielts/attempt-store'
import { hasTimerExpired, IELTS_EXAM_ASSISTANCE_BLOCKS, isAssistanceAllowed } from '@/lib/ielts/exam-policy'
import {
  buildMockResult,
  calculateOverallMockBand,
  calculateWritingPracticeBand,
  convertRawToBand,
  roundOverallBand,
  scoreIeltsQuestion,
  scoreObjectiveSection,
} from '@/lib/ielts/scoring'

describe('Phase 8 IELTS content separation', () => {
  test('keeps Academic and General Reading/Writing separate while Listening/Speaking remain shared', () => {
    const academic = PHASE8_MOCKS.find(mock => mock.testType === 'ACADEMIC')!
    const general = PHASE8_MOCKS.find(mock => mock.testType === 'GENERAL_TRAINING')!

    expect(academic.sections.find(section => section.skill === 'LISTENING')?.questions.map(q => q.id))
      .toEqual(general.sections.find(section => section.skill === 'LISTENING')?.questions.map(q => q.id))
    expect(academic.sections.find(section => section.skill === 'SPEAKING')?.questions.map(q => q.id))
      .toEqual(general.sections.find(section => section.skill === 'SPEAKING')?.questions.map(q => q.id))
    expect(academic.sections.find(section => section.skill === 'READING')?.questions.map(q => q.id))
      .not.toEqual(general.sections.find(section => section.skill === 'READING')?.questions.map(q => q.id))
    expect(academic.sections.find(section => section.skill === 'WRITING')?.tasks[0].instructions)
      .not.toEqual(general.sections.find(section => section.skill === 'WRITING')?.tasks[0].instructions)
  })

  test('covers every requested reusable question renderer type', () => {
    expect(PHASE8_QUESTION_TYPES).toEqual([
      'MULTIPLE_CHOICE',
      'MATCHING',
      'PLAN_MAP_DIAGRAM_LABELLING',
      'FORM_COMPLETION',
      'NOTE_COMPLETION',
      'TABLE_COMPLETION',
      'FLOWCHART_COMPLETION',
      'SUMMARY_COMPLETION',
      'SENTENCE_COMPLETION',
      'SHORT_ANSWER',
      'TRUE_FALSE_NOT_GIVEN',
      'YES_NO_NOT_GIVEN',
      'MATCHING_HEADINGS',
      'MATCHING_FEATURES',
      'MATCHING_SENTENCE_ENDINGS',
    ])
  })

  test('strips answer keys from public mock payloads', () => {
    const publicMock = stripAnswerKeys(PHASE8_MOCKS[0])
    const serialized = JSON.stringify(publicMock)

    expect(serialized).not.toContain('answerKey')
    expect(publicMock.sections[0].questions[0]).not.toHaveProperty('answerKey')
  })
})

describe('Phase 8 deterministic IELTS scoring', () => {
  test('enforces answer word limits and accepted variants', () => {
    const mock = PHASE8_MOCKS[0]
    const shortAnswer = mock.sections[0].questions.find(question => question.id === 'l9')!

    expect(scoreIeltsQuestion(shortAnswer, 'photo identification').isCorrect).toBe(true)
    const tooLong = scoreIeltsQuestion(shortAnswer, 'my photo identification card')
    expect(tooLong.isCorrect).toBe(false)
    expect(tooLong.evidence.wordLimitExceeded).toBe(true)
  })

  test('uses mock-version conversion tables for objective skills', () => {
    const mock = PHASE8_MOCKS[0]
    const table = mock.conversionTables.find(candidate => candidate.skill === 'LISTENING')!

    expect(convertRawToBand(0, table)).toBe(4)
    expect(convertRawToBand(7, table)).toBe(7)
    expect(convertRawToBand(999, table)).toBe(table.rows.at(-1)?.band)
  })

  test('scores Listening and Reading objective questions server-side from answer keys', () => {
    const mock = PHASE8_MOCKS[0]
    const responses = mock.sections
      .filter(section => section.skill === 'LISTENING' || section.skill === 'READING')
      .flatMap(section => section.questions.map(question => ({ questionId: question.id, value: question.answerKey.value })))

    expect(scoreObjectiveSection(mock, 'LISTENING', responses).rawScore).toBe(10)
    expect(scoreObjectiveSection(mock, 'READING', responses).rawScore).toBe(6)
  })
})

describe('Phase 8 IELTS band arithmetic', () => {
  test('weights Writing Task 2 twice as much as Task 1', () => {
    expect(calculateWritingPracticeBand(6, 7.5)).toBe(7)
  })

  test('applies official half-band overall rounding thresholds', () => {
    expect(roundOverallBand(6.24)).toBe(6)
    expect(roundOverallBand(6.25)).toBe(6.5)
    expect(roundOverallBand(6.74)).toBe(6.5)
    expect(roundOverallBand(6.75)).toBe(7)
  })

  test('does not calculate an overall result when any skill is missing', () => {
    const overall = calculateOverallMockBand([
      { skill: 'LISTENING', bandEstimate: 7 },
      { skill: 'READING', bandEstimate: 7 },
      { skill: 'WRITING', bandEstimate: null },
      { skill: 'SPEAKING', bandEstimate: 6.5 },
    ])

    expect(overall.overallBandEstimate).toBeNull()
    expect(overall.arithmetic).toBeNull()
  })

  test('builds an incomplete mock result with readiness separate from band estimate', () => {
    const mock = PHASE8_MOCKS[0]
    const result = buildMockResult({
      mock,
      responses: [],
      writingBands: { task1: 6, task2: null },
      speakingBand: null,
    })

    expect(result.overallBandEstimate).toBeNull()
    expect(result.readinessScore).toBeGreaterThanOrEqual(0)
    expect(result.unofficialNotice).toMatch(/unofficial practice estimate/i)
  })
})

describe('Phase 8 locked exam mode policy', () => {
  test('tracks timer expiration exactly', () => {
    expect(hasTimerExpired('2026-06-30T12:00:00.000Z', new Date('2026-06-30T11:59:59.999Z'))).toBe(false)
    expect(hasTimerExpired('2026-06-30T12:00:00.000Z', new Date('2026-06-30T12:00:00.000Z'))).toBe(true)
  })

  test('blocks assistance tools in locked exam mode', () => {
    const attempt = createAttempt({
      userId: 'user-1',
      mockSlug: 'academic-mock-1',
      testType: 'ACADEMIC',
      durationMinutes: 1,
      mode: 'full_mock',
      lockedExamMode: true,
    })

    expect(attempt.lockedExamMode).toBe(true)
    expect(isAssistanceAllowed(attempt.lockedExamMode)).toBe(false)
    expect(IELTS_EXAM_ASSISTANCE_BLOCKS).toContain('dictionary')
    expect(IELTS_EXAM_ASSISTANCE_BLOCKS).toContain('grammar correction')
  })
})
