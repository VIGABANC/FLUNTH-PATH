import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'

import { READING_PASSAGES } from '../prisma/phase5-seed'
import { calculateReadingPercent, normaliseShortAnswer, scoreReadingAnswer } from '../src/lib/reading/scoring'
import { validateSelectionOffsets } from '../src/lib/reading/security'

describe('Phase 5 Reading Lab', () => {
  test('ships original A1-B2 passage coverage with objective questions', () => {
    const levels = new Set(READING_PASSAGES.map((passage) => passage.cefrLevel))

    expect(levels).toEqual(new Set(['A1', 'A2', 'B1', 'B2']))
    expect(READING_PASSAGES.length).toBeGreaterThanOrEqual(8)
    expect(READING_PASSAGES.every((passage) => passage.content.length > 40)).toBe(true)
    expect(READING_PASSAGES.every((passage) => passage.learningObjectives.length > 0)).toBe(true)
    expect(READING_PASSAGES.every((passage) => passage.questions.length > 0)).toBe(true)
    expect(READING_PASSAGES.some((passage) => passage.isIeltsStyle)).toBe(true)
  })

  test('deterministically scores option and short-answer responses', () => {
    const question = {
      explanation: 'The notice states Saturday hours are 10:00 am - 4:00 pm.',
      options: [
        { id: 'wrong', text: '9:00 am', isCorrect: false, distractorRationale: 'That is the weekday opening time.' },
        { id: 'right', text: '10:00 am', isCorrect: true },
      ],
    }

    expect(scoreReadingAnswer(question, { selectedOptionId: 'right' })).toMatchObject({ isCorrect: true })
    expect(scoreReadingAnswer(question, { selectedOptionId: 'wrong' })).toMatchObject({
      isCorrect: false,
      feedback: 'That is the weekday opening time. - The notice states Saturday hours are 10:00 am - 4:00 pm.',
    })
    expect(scoreReadingAnswer(question, { textAnswer: ' 10:00 am! ' })).toMatchObject({ isCorrect: true })
    expect(normaliseShortAnswer('  The   City-Library. ')).toBe('the city-library')
    expect(calculateReadingPercent(3, 4)).toBe(75)
    expect(calculateReadingPercent(0, 0)).toBeNull()
  })

  test('validates exact selection offsets before saving notes or actions', () => {
    const content = 'The platform was empty. Mira glanced at the clock.'
    const selectedText = 'Mira glanced'
    const startIndex = content.indexOf(selectedText)

    expect(validateSelectionOffsets(content, selectedText, { startIndex, endIndex: startIndex + selectedText.length })).toMatchObject({
      valid: true,
      startIndex,
      endIndex: startIndex + selectedText.length,
    })
    expect(validateSelectionOffsets(content, selectedText, { startIndex: 0, endIndex: selectedText.length }).valid).toBe(false)
    expect(validateSelectionOffsets(content, selectedText, undefined)).toMatchObject({ valid: true, startIndex: null, endIndex: null })
  })

  test('schema keeps answer keys server-side and stores private learner reading data', () => {
    const schema = readFileSync(join(process.cwd(), 'prisma/schema.prisma'), 'utf8')

    expect(schema).toContain('model ReadingQuestion')
    expect(schema).toContain('version     Int')
    expect(schema).toContain('model ReadingAnswerOption')
    expect(schema).toContain('isCorrect           Boolean')
    expect(schema).toContain('distractorRationale String?')
    expect(schema).toContain('model ReadingAttempt')
    expect(schema).toContain('userId      String')
    expect(schema).toContain('model PassageAnnotation')
    expect(schema).toContain('startIndex   Int')
    expect(schema).toContain('model WordLookupCache')
    expect(schema).toContain('@@unique([word, lemma, sense, contextHash, language])')
  })

  test('reading routes enforce locked-test and question ownership checks', () => {
    const actionRoute = readFileSync(join(process.cwd(), 'src/app/api/reading/action/route.ts'), 'utf8')
    const lookupRoute = readFileSync(join(process.cwd(), 'src/app/api/reading/lookup/route.ts'), 'utf8')
    const attemptRoute = readFileSync(join(process.cwd(), 'src/app/api/reading/attempt/route.ts'), 'utf8')
    const saveCardRoute = readFileSync(join(process.cwd(), 'src/app/api/reading/save-card/route.ts'), 'utf8')

    expect(actionRoute).toContain('getLockedReadingAssistanceReason')
    expect(actionRoute).toContain('validateSelectionOffsets')
    expect(lookupRoute).toContain('getLockedReadingAssistanceReason')
    expect(attemptRoute).toContain('question.passageId !== attempt.passageId')
    expect(saveCardRoute).toContain('confirmed')
    expect(saveCardRoute).toContain('createFlashcardForUser')
  })
})
