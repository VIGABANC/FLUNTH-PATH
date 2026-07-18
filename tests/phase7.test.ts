import { describe, expect, test } from 'vitest'
import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { scoreListeningQuestion } from '@/lib/listening/scoring'
import { SpeakingAssessmentSchema } from '@/lib/speaking/speaking-schema'
import { calculateIeltsSpeakingPracticeBand, makeAssessment } from '@/lib/speaking/speaking-evaluator'
import { ACCEPTED_RECORDING_MIME_TYPES, MAX_RECORDING_BYTES, assertUserOwnsStoragePath } from '@/lib/speaking/storage'
import { PHASE7_LISTENING_SEEDS } from '../prisma/phase7-seed'

describe('Phase 7 listening scoring', () => {
  test('scores fixed listening answers deterministically with spelling variants', () => {
    const result = scoreListeningQuestion({
      id: 'q1',
      points: 1,
      answerKey: {
        kind: 'ordered_blanks',
        value: ['9:20'],
        variants: { '0': ['nine twenty', '9.20'] },
      },
      wordLimit: 2,
    }, ['Nine twenty'])

    expect(result.isCorrect).toBe(true)
    expect(result.earnedPoints).toBe(1)
  })

  test('enforces word limits', () => {
    const result = scoreListeningQuestion({
      id: 'q2',
      points: 1,
      answerKey: { kind: 'single', value: 'social' },
      wordLimit: 1,
    }, 'very social')

    expect(result.isCorrect).toBe(false)
    expect(result.evidence.wordLimitExceeded).toBe(true)
  })
})

describe('Phase 7 speaking feedback validation', () => {
  test('requires pronunciation not assessed when only transcript is available', () => {
    const parsed = SpeakingAssessmentSchema.parse({
      schemaVersion: '1.0',
      status: 'completed',
      mode: 'ielts_practice',
      transcript: 'I enjoy learning English because it helps me at work.',
      audioQuality: 'usable',
      criteria: [
        { name: 'Fluency and Coherence', bandOrLevelEstimate: 6, confidence: 'medium', summary: 'Clear.', evidence: [{ transcriptText: 'I enjoy learning English', claim: 'Opening idea.' }], actions: ['Add examples.'] },
        { name: 'Lexical Resource', bandOrLevelEstimate: 6, confidence: 'medium', summary: 'Adequate.', evidence: [{ transcriptText: 'helps me at work', claim: 'Topic vocabulary.' }], actions: ['Use precise nouns.'] },
        { name: 'Grammatical Range and Accuracy', bandOrLevelEstimate: 6, confidence: 'medium', summary: 'Mostly controlled.', evidence: [{ transcriptText: 'because it helps me', claim: 'Clause evidence.' }], actions: ['Add complex forms.'] },
        { name: 'Pronunciation', bandOrLevelEstimate: null, confidence: 'low', summary: 'Pronunciation not assessed.', evidence: [{ transcriptText: 'I enjoy learning English', claim: 'Transcript-only path.' }], actions: ['Submit audio to assess pronunciation.'] },
      ],
      confidence: 'medium',
      pronunciationAssessed: false,
      fillerWords: [],
      repeatedPhrases: [],
      grammarIssues: [],
      vocabularySuggestions: [],
      priorityActions: ['Add one example.'],
      relatedLessons: [],
      unofficialNotice: 'This is an AI-generated practice estimate, not an official IELTS result.',
    })

    expect(parsed.criteria.find(c => c.name === 'Pronunciation')?.bandOrLevelEstimate).toBeNull()
  })

  test('rejects transcript evidence that is not present', () => {
    const invalid = SpeakingAssessmentSchema.safeParse({
      schemaVersion: '1.0',
      status: 'completed',
      mode: 'cefr_practice',
      transcript: 'This transcript has one sentence.',
      audioQuality: 'good',
      criteria: [
        { name: 'Task Completion', bandOrLevelEstimate: 'developing', confidence: 'medium', summary: 'Ok.', evidence: [{ transcriptText: 'missing text', claim: 'Bad evidence.' }], actions: ['Continue.'] },
        { name: 'Clarity', bandOrLevelEstimate: 'good', confidence: 'medium', summary: 'Ok.', evidence: [{ transcriptText: 'This transcript', claim: 'Good evidence.' }], actions: ['Continue.'] },
        { name: 'Lexical Resource', bandOrLevelEstimate: 'good', confidence: 'medium', summary: 'Ok.', evidence: [{ transcriptText: 'one sentence', claim: 'Good evidence.' }], actions: ['Continue.'] },
      ],
      confidence: 'medium',
      pronunciationAssessed: true,
      fillerWords: [],
      repeatedPhrases: [],
      grammarIssues: [],
      vocabularySuggestions: [],
      priorityActions: ['Continue.'],
      relatedLessons: [],
      unofficialNotice: 'This is an AI-generated practice estimate, not an official IELTS result.',
    })

    expect(invalid.success).toBe(false)
  })

  test('averages IELTS speaking criteria equally', () => {
    expect(calculateIeltsSpeakingPracticeBand([
      { name: 'Fluency and Coherence', bandOrLevelEstimate: 6 },
      { name: 'Lexical Resource', bandOrLevelEstimate: 6.5 },
      { name: 'Grammatical Range and Accuracy', bandOrLevelEstimate: 5.5 },
      { name: 'Pronunciation', bandOrLevelEstimate: 6 },
    ])).toBe(6)
  })

  test('marks noisy audio for review without suppressing transcript evidence', () => {
    const assessment = makeAssessment({
      transcript: 'I live near the city centre because it is convenient for my work.',
      mode: 'ielts_practice',
      audioAnalysed: true,
      audioQuality: 'poor',
      transcriptionConfidence: 0.42,
    })

    expect(assessment.status).toBe('needs_review')
    expect(assessment.audioQuality).toBe('poor')
    expect(assessment.confidence).toBe('low')
    expect(assessment.transcriptionConfidence).toBe(0.42)
    expect(assessment.criteria.every(criterion => criterion.evidence.length > 0)).toBe(true)
  })

  test('separates valid accent identity from pronunciation intelligibility', () => {
    const assessment = makeAssessment({
      transcript: 'I enjoy speaking English because I can meet people from different countries and explain my ideas clearly.',
      mode: 'ielts_practice',
      audioAnalysed: true,
      audioQuality: 'usable',
    })
    const pronunciation = assessment.criteria.find(criterion => criterion.name === 'Pronunciation')

    expect(pronunciation?.summary.toLowerCase()).toContain('intelligibility')
    expect(pronunciation?.summary.toLowerCase()).toContain('accent identity was not penalised')
    expect(assessment.priorityActions).toContain('Practise intelligibility, not accent replacement.')
  })
})

describe('Phase 7 private recording safeguards', () => {
  test('blocks cross-user object paths', () => {
    expect(() => assertUserOwnsStoragePath('user-a', 'user-b/submission/recording.webm')).toThrow(/Cross-user/)
  })

  test('documents accepted MIME and max file size limits', () => {
    expect(ACCEPTED_RECORDING_MIME_TYPES).toContain('audio/webm')
    expect(MAX_RECORDING_BYTES).toBe(25 * 1024 * 1024)
  })

  test('RLS keeps speaking recordings private with no default editor or admin access', () => {
    const sql = readFileSync(path.resolve('prisma/phase7-rls.sql'), 'utf8')
    const executableSql = sql
      .split('\n')
      .filter(line => !line.trim().startsWith('--'))
      .join('\n')

    expect(sql).toMatch(/'speaking-recordings', 'speaking-recordings', false/)
    expect(executableSql).toMatch(/bucket_id = 'speaking-recordings'[\s\S]+split_part\(name, '\/', 1\) = auth\.uid\(\)::text/)
    expect(executableSql).not.toMatch(/\b(editor|admin|role|roles)\b/i)
  })
})

describe('Phase 7 listening audio asset contract', () => {
  test('seeded listening assets use private WAV object paths that generation/upload scripts can satisfy', () => {
    expect(PHASE7_LISTENING_SEEDS).toHaveLength(4)
    for (const seed of PHASE7_LISTENING_SEEDS) {
      expect(seed.segments.length).toBeGreaterThan(0)
      expect(`phase7/listening/${seed.slug}.wav`).toMatch(/^phase7\/listening\/[a-z0-9-]+\.wav$/)
      expect(seed.transcript.length).toBeGreaterThan(20)
    }
  })

  test('generated original WAV files and manifest exist for private listening upload', () => {
    const manifestPath = path.resolve('prisma/seed-assets/listening/manifest.json')
    expect(existsSync(manifestPath)).toBe(true)
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
      assets: Array<{ slug: string; filePath: string; objectPath: string; bytes: number; sha256: string }>
    }
    expect(manifest.assets).toHaveLength(PHASE7_LISTENING_SEEDS.length)
    for (const asset of manifest.assets) {
      const filePath = path.resolve(asset.filePath)
      expect(asset.objectPath).toBe(`phase7/listening/${asset.slug}.wav`)
      expect(asset.sha256).toMatch(/^[a-f0-9]{64}$/)
      expect(existsSync(filePath)).toBe(true)
      expect(statSync(filePath).size).toBe(asset.bytes)
      expect(asset.bytes).toBeGreaterThan(100_000)
    }
  })
})
