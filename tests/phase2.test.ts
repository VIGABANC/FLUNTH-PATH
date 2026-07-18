import { describe, expect, test } from 'vitest'

import { placementItems } from '../src/lib/placement/content'
import { isPlacementAnswerCorrect, scorePlacement, type PlacementResponseForScoring } from '../src/lib/placement/scoring'

describe('Phase 2 placement content', () => {
  test('ships original versioned questions for grammar, vocabulary, and reading across A1-B2', () => {
    expect(placementItems).toHaveLength(12)
    expect(new Set(placementItems.map((item) => item.id)).size).toBe(placementItems.length)
    expect(new Set(placementItems.map((item) => item.skill))).toEqual(new Set(['GRAMMAR', 'VOCABULARY', 'READING']))
    expect(new Set(placementItems.map((item) => item.cefrLevel))).toEqual(new Set(['A1', 'A2', 'B1', 'B2']))
    expect(placementItems.every((item) => item.correctAnswer && item.acceptableAnswers.length > 0)).toBe(true)
    expect(placementItems.every((item) => item.question.length > 20)).toBe(true)
  })
})

describe('Phase 2 deterministic placement scoring', () => {
  test('normalizes answer variants without exposing answer keys to the client', () => {
    expect(isPlacementAnswerCorrect('  Took. ', 'took', ['took'])).toBe(true)
    expect(isPlacementAnswerCorrect('TAKE', 'took', ['took'])).toBe(false)
  })

  test('estimates assessed skills and leaves listening, writing, and speaking not assessed', () => {
    const responses: PlacementResponseForScoring[] = [
      response('g1', 'GRAMMAR', 'A1', true, ['be-present']),
      response('g2', 'GRAMMAR', 'A2', true, ['past-simple']),
      response('g3', 'GRAMMAR', 'B1', false, ['conditionals']),
      response('g4', 'GRAMMAR', 'B2', false, ['linking-devices']),
      response('v1', 'VOCABULARY', 'A1', true, ['daily-life']),
      response('v2', 'VOCABULARY', 'A2', true, ['travel']),
      response('v3', 'VOCABULARY', 'B1', true, ['work']),
      response('v4', 'VOCABULARY', 'B2', false, ['academic-vocabulary']),
      response('r1', 'READING', 'A1', true, ['reading-for-detail']),
      response('r2', 'READING', 'A2', false, ['reading-for-purpose']),
      response('r3', 'READING', 'B1', false, ['main-idea']),
      response('r4', 'READING', 'B2', false, ['inference']),
    ]

    const result = scorePlacement(responses)

    expect(result.grammarScore).toBe(50)
    expect(result.vocabScore).toBe(75)
    expect(result.readingScore).toBe(25)
    expect(result.evidenceCount).toBe(12)
    expect(result.confidence).toBe('medium')
    expect(result.skillEstimates.find((estimate) => estimate.skill === 'grammar')?.level).toBe('A2')
    expect(result.skillEstimates.find((estimate) => estimate.skill === 'vocabulary')?.level).toBe('B1')
    expect(result.skillEstimates.find((estimate) => estimate.skill === 'reading')?.level).toBe('A1')
    expect(result.recommendedStart).toBe('A1')
    expect(result.skillEstimates.find((estimate) => estimate.skill === 'listening')?.status).toBe('not_assessed')
    expect(result.skillEstimates.find((estimate) => estimate.skill === 'writing')?.status).toBe('not_assessed')
    expect(result.skillEstimates.find((estimate) => estimate.skill === 'speaking')?.status).toBe('not_assessed')
    expect(result.weakConcepts).toContain('conditionals')
  })
})

function response(
  questionId: string,
  skill: PlacementResponseForScoring['question']['skill'],
  cefrLevel: PlacementResponseForScoring['question']['cefrLevel'],
  isCorrect: boolean,
  conceptTags: string[],
): PlacementResponseForScoring {
  return {
    questionId,
    userAnswer: isCorrect ? 'correct' : 'wrong',
    isCorrect,
    question: {
      skill,
      cefrLevel,
      conceptTags,
    },
  }
}
