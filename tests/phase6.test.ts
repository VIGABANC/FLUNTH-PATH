import { describe, expect, test } from 'vitest'

import {
  calculateFullWritingMockBand,
  criterionNamesForTask,
  createSubmissionHash,
  runWritingPreflight,
  validateWritingAssessment,
} from '@/lib/writing/writing-pipeline'
import type { WritingAssessmentType } from '@/lib/writing/writing-schema'

const essayText = 'In my opinion, public parks improve health. They also give families a free place to meet.'

function baseAssessment(overrides: Partial<WritingAssessmentType> = {}): WritingAssessmentType {
  return {
    schemaVersion: '1.0',
    assessmentStatus: 'completed',
    assessmentType: 'ielts_practice',
    taskId: 'task-1',
    taskVersion: 1,
    submissionId: 'submission-1',
    submissionHash: 'hash',
    rubricVersion: 'ielts_public_criteria_2023',
    promptVersion: 'writing_phase6_v1',
    provider: 'test',
    model: 'test-model',
    taskCompliance: {
      taskType: 'task_2',
      rawWordCount: 15,
      effectiveWordCount: 15,
      minimumWordCount: 250,
      underlength: true,
      connectedText: true,
      primarilyEnglish: true,
      copiedPromptWordCount: 0,
      promptRequirements: [],
      overviewPresent: null,
      purposeClear: null,
      toneAppropriate: null,
      positionClear: true,
    },
    criteria: [
      criterion('task_response', 6),
      criterion('coherence_cohesion', 5.5),
      criterion('lexical_resource', 6),
      criterion('grammatical_range_accuracy', 5.5),
    ],
    taskPracticeBand: 6,
    confidence: 'medium',
    scoreRationale: 'The response gives a clear position but needs more development.',
    strengths: ['Clear position.'],
    priorityActions: [
      { priority: 1, action: 'Develop the main idea with a specific example.', relatedCriterion: 'task_response', relatedLessonId: null },
    ],
    errors: [
      {
        id: 'valid-error',
        span: { start: 0, end: 13, text: 'In my opinion' },
        category: 'position',
        severity: 'minor',
        original: 'In my opinion',
        correction: null,
        explanation: 'This position phrase is clear but basic.',
        relatedGrammarLessonId: null,
        flashcardCandidate: false,
      },
      {
        id: 'invalid-error',
        span: { start: 0, end: 4, text: 'Wrong' },
        category: 'word_choice',
        severity: 'minor',
        original: 'Wrong',
        correction: 'Correct',
        explanation: 'This span does not match the submission and must be removed.',
        relatedGrammarLessonId: null,
        flashcardCandidate: false,
      },
    ],
    improvedOutline: [],
    vocabularySuggestions: [],
    reviewFlags: [],
    disclaimer: 'This is an AI-generated practice estimate, not an official IELTS result.',
    ...overrides,
  }
}

function criterion(criterionName: WritingAssessmentType['criteria'][number]['criterion'], band: WritingAssessmentType['criteria'][number]['band']) {
  return {
    criterion: criterionName,
    anchorBand: Math.floor(band),
    band,
    confidence: 'medium' as const,
    summary: `${criterionName} summary`,
    evidence: [
      {
        type: 'strength' as const,
        claim: 'The opening gives a clear position.',
        spans: [{ start: 0, end: 13, text: 'In my opinion' }],
      },
      {
        type: 'limitation' as const,
        claim: 'This invalid span should be dropped.',
        spans: [{ start: 0, end: 4, text: 'Wrong' }],
      },
    ],
    nextBandActions: ['Add more specific support.'],
  }
}

describe('Phase 6 writing pipeline', () => {
  test('routes IELTS Task 1 and Task 2 to the correct first criterion', () => {
    expect(criterionNamesForTask({ testType: 'academic', taskNumber: 1 })[0]).toBe('task_achievement')
    expect(criterionNamesForTask({ testType: 'general_training', taskNumber: 1 })[0]).toBe('task_achievement')
    expect(criterionNamesForTask({ testType: 'academic', taskNumber: 2 })[0]).toBe('task_response')
  })

  test('detects underlength, <=20-word responses, copied prompt text and task-data gaps', () => {
    const task = {
      id: 'task-1',
      version: 1,
      testType: 'academic',
      taskNumber: 1,
      prompt: 'Describe the changes in the public park between 2000 and 2020.',
      minimumWords: 150,
      groundTruthJson: null,
      requirementsJson: [],
    }
    const preflight = runWritingPreflight(task, 'Describe the changes in the public park between 2000 and 2020.')

    expect(preflight.underlength).toBe(true)
    expect(preflight.twentyWordsOrFewer).toBe(true)
    expect(preflight.copiedPromptWordCount).toBeGreaterThan(0)
    expect(preflight.taskDataAvailable).toBe(false)
    expect(preflight.flags).toContain('TASK_DATA_UNAVAILABLE')
  })

  test('applies Task 2 double weighting for full writing mock estimates', () => {
    expect(calculateFullWritingMockBand(5.5, 6)).toBe(6)
    expect(calculateFullWritingMockBand(6, 6.5)).toBe(6.5)
  })

  test('validates spans, recomputes task band, and caps <=20-word IELTS responses at band 1', () => {
    const task = {
      id: 'task-1',
      version: 3,
      testType: 'academic',
      taskNumber: 2,
      prompt: 'Some people think parks are important. To what extent do you agree?',
      minimumWords: 250,
      groundTruthJson: null,
      requirementsJson: [],
    }
    const preflight = runWritingPreflight(task, essayText)
    const safe = validateWritingAssessment(baseAssessment(), task, {
      id: 'submission-1',
      submissionHash: createSubmissionHash(essayText),
      plainTextSnapshot: essayText,
    }, preflight)

    expect(safe.taskPracticeBand).toBe(1)
    expect(safe.confidence).toBe('low')
    expect(safe.errors).toHaveLength(1)
    expect(safe.criteria[0].evidence.flatMap((evidence) => evidence.spans)).toHaveLength(1)
    expect(safe.taskId).toBe('task-1')
    expect(safe.taskVersion).toBe(3)
  })

  test('keeps general-English writing separate from IELTS bands', () => {
    const task = {
      id: 'general-task',
      version: 1,
      testType: 'general_english',
      taskNumber: null,
      prompt: 'Write a short email to a friend.',
      minimumWords: null,
      groundTruthJson: null,
      requirementsJson: [],
    }
    const preflight = runWritingPreflight(task, essayText)
    const safe = validateWritingAssessment(baseAssessment(), task, {
      id: 'submission-general',
      submissionHash: createSubmissionHash(essayText),
      plainTextSnapshot: essayText,
    }, preflight)

    expect(safe.assessmentType).toBe('cefr_practice')
    expect(safe.taskPracticeBand).toBeNull()
    expect(safe.rubricVersion).toBe('fluentpath_cefr_writing_v1')
  })
})
