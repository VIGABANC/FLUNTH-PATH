import { describe, expect, test } from 'vitest'
import audioManifest from '../prisma/seed-assets/ielts-phase11/listening/manifest.json'
import { generatePhase11ContentBank, validateGeneratedContentBank } from '@/lib/ielts/phase11-content-bank'

describe('Phase 11 original IELTS content bank', () => {
  test('meets required content targets with reviewed original records', () => {
    const bank = generatePhase11ContentBank()
    expect(bank.counts).toEqual(expect.objectContaining({
      academicMocks: 10,
      generalTrainingMocks: 10,
      listeningSectionTests: 20,
      academicReadingSectionTests: 20,
      generalTrainingReadingSectionTests: 20,
      academicWritingTask1Prompts: 30,
      generalTrainingWritingTask1Prompts: 30,
      writingTask2Prompts: 50,
      speakingSets: 30,
      lifeSkillsA1Sets: 6,
      lifeSkillsA2Sets: 6,
      lifeSkillsB1Sets: 6,
      listeningDrills: 260,
      readingDrills: 280,
    }))
    expect(bank.review.status).toBe('approved_for_import')
    expect(JSON.stringify(bank)).not.toMatch(/official IELTS passage|model answer|examiner comment/i)
  })

  test('has unique slugs and answer keys for objective questions', () => {
    const validation = validateGeneratedContentBank(generatePhase11ContentBank())
    expect(validation.ok).toBe(true)
    expect(validation.duplicates).toEqual([])
    expect(validation.missingAnswerKeys).toEqual([])
    expect(validation.objectiveQuestionCount).toBeGreaterThan(3000)
  })

  test('includes generated listening audio assets with provenance and non-empty WAV files', () => {
    expect(audioManifest.provider).toBe('windows-sapi')
    expect(audioManifest.assets).toHaveLength(20)
    expect(audioManifest.assets.every(asset => asset.bytes > 100_000)).toBe(true)
    expect(audioManifest.assets.every(asset => asset.rightsStatus === 'LICENSED')).toBe(true)
    expect(audioManifest.assets.every(asset => asset.provenance.includes('no official IELTS audio used'))).toBe(true)
    expect(new Set(audioManifest.assets.map(asset => asset.sha256)).size).toBe(audioManifest.assets.length)
  })
})
