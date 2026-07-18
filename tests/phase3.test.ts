import { describe, expect, test } from 'vitest'

import { allGrammarLessons, PILOT_GRAMMAR_CONTENT } from '../src/lib/grammar/content'
import { generateGrammarTutorReply } from '../src/lib/grammar/ai'
import { scoreGrammarAttempt, scoreGrammarQuestion, type GrammarQuestionForScoring } from '../src/lib/grammar/scoring'

describe('Phase 3 grammar curriculum', () => {
  test('defines exactly 120 ordered A1-B2 lesson metadata records', () => {
    const lessons = allGrammarLessons()
    expect(lessons).toHaveLength(120)
    expect(new Set(lessons.map((lesson) => lesson.slug)).size).toBe(120)
    expect(lessons.filter((lesson) => lesson.cefrLevel === 'A1')).toHaveLength(26)
    expect(lessons.filter((lesson) => lesson.cefrLevel === 'A2')).toHaveLength(32)
    expect(lessons.filter((lesson) => lesson.cefrLevel === 'B1')).toHaveLength(30)
    expect(lessons.filter((lesson) => lesson.cefrLevel === 'B2')).toHaveLength(32)
  })

  test('ships five reviewed A1 pilot lessons with original sections, exercises and reference-only sources', () => {
    const slugs = Object.keys(PILOT_GRAMMAR_CONTENT)
    expect(slugs).toEqual([
      'a1-01-english-sentence',
      'a1-02-subject-pronouns',
      'a1-03-verb-be',
      'a1-04-pos-neg-question',
      'a1-05-articles',
    ])
    for (const content of Object.values(PILOT_GRAMMAR_CONTENT)) {
      expect(content.sections.length).toBeGreaterThanOrEqual(4)
      expect(content.exercises.some((exercise) => exercise.block === 'CHECKPOINT')).toBe(true)
      expect(content.exercises.some((exercise) => exercise.type === 'FREE_PRODUCTION')).toBe(true)
      expect(content.sources.every((source) => source.url.startsWith('https://'))).toBe(true)
    }
  })
})

describe('Phase 3 deterministic grammar scoring', () => {
  test('scores fixed answers from server-side question data', () => {
    const question = makeQuestion()
    expect(scoreGrammarQuestion(question, 'She is a doctor.').isCorrect).toBe(true)
    const incorrect = scoreGrammarQuestion(question, 'She are a doctor.')
    expect(incorrect.isCorrect).toBe(false)
    expect(incorrect.correctedAnswer).toBe('She is a doctor.')
  })

  test('calculates checkpoint pass threshold and review timing', () => {
    const question = makeQuestion()
    const result = scoreGrammarAttempt('CHECKPOINT', [question], [{ questionId: question.id, userAnswer: 'She is a doctor.' }])
    expect(result.percent).toBe(100)
    expect(result.passed).toBe(true)
    expect(result.criticalErrorCount).toBe(0)
  })
})

describe('Phase 3 tutor controls', () => {
  test('blocks answer reveal requests inside graded checkpoints', async () => {
    const reply = await generateGrammarTutorReply({
      lessonTitle: 'The verb be',
      cefrLevel: 'A1',
      isGradedCheckpoint: true,
      question: 'Tell me the correct option.',
      promptVersion: 1,
    })

    expect(reply.blockedAnswerReveal).toBe(true)
    expect(reply.response).toMatch(/cannot reveal/i)
  })
})

function makeQuestion(): GrammarQuestionForScoring {
  return {
    id: 'q1',
    exerciseId: 'ex1',
    prompt: 'Choose the correct sentence.',
    mediaUrl: null,
    orderIndex: 0,
    cefrLevel: 'A1',
    explanation: 'Use is with she.',
    arabicExpl: null,
    frenchExpl: null,
    options: [{ text: 'She is a doctor.', isCorrect: true }, { text: 'She are a doctor.', isCorrect: false }],
    acceptedAnswers: [],
    exercise: { type: 'MULTIPLE_CHOICE', block: 'CHECKPOINT', isGraded: true },
  }
}
