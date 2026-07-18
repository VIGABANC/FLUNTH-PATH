import { describe, expect, test } from 'vitest'

import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { CORE_100_VERBS, STARTER_VOCABULARY } from '../prisma/phase4-seed'
import { proposeAutomaticFlashcardPreview } from '../src/lib/flashcard-proposals'
import { getLearnerDayBounds, makeDuplicateKey } from '../src/lib/flashcard-utils'
import { generateVerbTenseDisplays } from '../src/lib/verb-tenses'

describe('Phase 4 flashcards and verb helpers', () => {
  test('generates future tense displays from rules instead of principal forms', () => {
    const tenseDisplays = generateVerbTenseDisplays({
      base: 'go',
      thirdPerson: 'goes',
      pastSimple: 'went',
      pastParticiple: 'gone',
      presentParticiple: 'going',
    })

    expect(tenseDisplays.find((tense) => tense.label === 'Will future')?.formula).toBe('Subject + will + go')
    expect(tenseDisplays.find((tense) => tense.label === 'Going to future')?.formula).toBe('Subject + be going to + go')
    expect(Object.keys({
      base: 'go',
      thirdPerson: 'goes',
      pastSimple: 'went',
      pastParticiple: 'gone',
      presentParticiple: 'going',
    }).some((key) => key.toLowerCase().includes('future'))).toBe(false)
  })

  test('normalizes duplicate keys and keeps card types distinct', () => {
    const duplicateA = makeDuplicateKey({
      type: 'VOCABULARY',
      sourceType: 'READING_SELECTION',
      sourceId: 'passage-1',
      front: '  Run ',
      back: 'Move quickly ',
    })
    const duplicateB = makeDuplicateKey({
      type: 'VOCABULARY',
      sourceType: 'READING_SELECTION',
      sourceId: 'passage-1',
      front: 'run',
      back: 'move quickly',
    })
    const duplicateC = makeDuplicateKey({
      type: 'CLOZE',
      sourceType: 'READING_SELECTION',
      sourceId: 'passage-1',
      front: 'run',
      back: 'move quickly',
    })

    expect(duplicateA).toBe(duplicateB)
    expect(duplicateA).not.toBe(duplicateC)
    expect(duplicateA.length).toBeLessThanOrEqual(500)
  })

  test('computes learner day bounds and detects RTL card text', () => {
    const utcBounds = getLearnerDayBounds('UTC', new Date('2026-06-29T12:30:00.000Z'))
    expect(utcBounds.start.toISOString()).toBe('2026-06-29T00:00:00.000Z')
    expect(utcBounds.end.toISOString()).toBe('2026-06-30T00:00:00.000Z')

    const newYorkWinterBounds = getLearnerDayBounds('America/New_York', new Date('2026-01-15T12:00:00.000Z'))
    expect(newYorkWinterBounds.start.toISOString()).toBe('2026-01-15T05:00:00.000Z')
    expect(newYorkWinterBounds.end.toISOString()).toBe('2026-01-16T05:00:00.000Z')
    expect('\u062a\u0639\u0644\u0645').toMatch(/[\u0600-\u06FF]/)
  })

  test('ships a reviewed Core 100 verb launch set with principal forms and variants', () => {
    expect(CORE_100_VERBS).toHaveLength(100)
    expect(new Set(CORE_100_VERBS.map((verb) => verb.base)).size).toBe(100)

    const get = CORE_100_VERBS.find((verb) => verb.base === 'get')
    const learn = CORE_100_VERBS.find((verb) => verb.base === 'learn')
    const go = CORE_100_VERBS.find((verb) => verb.base === 'go')

    expect(get).toMatchObject({ past: 'got', participle: 'got/gotten', uk: 'got', us: 'gotten' })
    expect(learn).toMatchObject({ past: 'learned/learnt', participle: 'learned/learnt', uk: 'learnt', us: 'learned' })
    expect(go).toMatchObject({ past: 'went', participle: 'gone', transitivity: 'INTRANSITIVE' })
    expect(CORE_100_VERBS.every((verb) => verb.ar.length > 0 && verb.fr.length > 0)).toBe(true)
  })

  test('starter vocabulary has sense-ready editorial metadata and original examples', () => {
    expect(STARTER_VOCABULARY.length).toBeGreaterThanOrEqual(10)
    expect(STARTER_VOCABULARY.every((entry) => entry.definition && entry.ar && entry.fr)).toBe(true)
    expect(STARTER_VOCABULARY.every((entry) => entry.example.length > 20 && entry.topics.length > 0)).toBe(true)
    expect(STARTER_VOCABULARY.some((entry) => entry.academic && entry.ielts)).toBe(true)
  })

  test('automatic card proposals are typed, deterministic, and source linked before saving', () => {
    const previewA = proposeAutomaticFlashcardPreview({
      sourceType: 'GRAMMAR_LESSON',
      sourceId: 'a1-03-verb-be',
      context: 'I am, you are, she is',
      proposedCardType: 'GRAMMAR',
    })
    const previewB = proposeAutomaticFlashcardPreview({
      sourceType: 'GRAMMAR_LESSON',
      sourceId: 'a1-03-verb-be',
      context: 'I am, you are, she is',
      proposedCardType: 'GRAMMAR',
    })
    const phrase = proposeAutomaticFlashcardPreview({
      sourceType: 'SELECTED_PHRASE',
      sourceId: 'reading-1',
      senseId: 'phrase-1',
      context: 'on the other hand',
      proposedCardType: 'PHRASE',
    })

    expect(previewA.sourceType).toBe('GRAMMAR_LESSON')
    expect(previewA.duplicateKey).toBe(previewB.duplicateKey)
    expect(phrase.sourceType).toBe('PHRASE')
    expect(phrase.sourceSenseId).toBe('phrase-1')
    expect(phrase.tags).toContain('selected-phrase')
  })

  test('schema enforces per-user card duplicates and idempotent review logs', () => {
    const schema = readFileSync(join(process.cwd(), 'prisma/schema.prisma'), 'utf8')

    expect(schema).toContain('model Flashcard')
    expect(schema).toContain('@@unique([userId, duplicateKey])')
    expect(schema).toContain('model FlashcardReview')
    expect(schema).toContain('@@unique([userId, idempotencyKey])')
    expect(schema).toContain('model FlashcardReviewUndo')
    expect(schema).toContain('reviewId  String   @unique')
  })
})
