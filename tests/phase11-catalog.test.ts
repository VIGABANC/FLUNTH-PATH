import { describe, expect, test } from 'vitest'
import { GET as getCatalogRoute } from '@/app/api/ielts/catalog/route'
import { getPhase11Catalogue } from '@/lib/ielts/phase11-catalog'
import { validateHttpsUrlForAllowedHosts } from '@/lib/security/url-allowlist'

describe('Phase 11 IELTS official catalogue', () => {
  test('exposes the required official variants without answer content', () => {
    const catalogue = getPhase11Catalogue()
    expect(catalogue.variants.map(variant => variant.code).sort()).toEqual([
      'ACADEMIC',
      'GENERAL_TRAINING',
      'LIFE_SKILLS_A1',
      'LIFE_SKILLS_A2',
      'LIFE_SKILLS_B1',
      'UKVI_ACADEMIC',
      'UKVI_GENERAL_TRAINING',
    ])
    expect(catalogue.questionTypes.length).toBeGreaterThanOrEqual(27)
    expect(JSON.stringify(catalogue)).not.toMatch(/official answer|model answer|examiner comment/i)
  })

  test('blocks arbitrary and private URLs from official-source import paths', () => {
    expect(validateHttpsUrlForAllowedHosts('https://ielts.org/take-a-test/test-types', ['ielts.org']).ok).toBe(true)
    expect(validateHttpsUrlForAllowedHosts('http://ielts.org/take-a-test/test-types', ['ielts.org']).ok).toBe(false)
    expect(validateHttpsUrlForAllowedHosts('https://example.com/ielts', ['ielts.org']).ok).toBe(false)
    expect(validateHttpsUrlForAllowedHosts('https://127.0.0.1/admin', ['ielts.org']).ok).toBe(false)
  })

  test('public catalog route returns minimized official metadata DTOs', async () => {
    const response = await getCatalogRoute()
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.sources[0]).toEqual(expect.objectContaining({
      approved: true,
      rightsStatus: 'REFERENCE_ONLY',
    }))
    expect(body.sources[0]).not.toHaveProperty('factsUsed')
    expect(body.unofficialNotice).toContain('unofficial')
  })
})
