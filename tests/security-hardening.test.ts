import { describe, expect, test, beforeEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import nextConfig, { securityHeaders } from '../next.config'
import { assertMemoryRateLimit, clearRateLimitsForTests, RateLimitError } from '@/lib/security/rate-limit'

beforeEach(() => {
  clearRateLimitsForTests()
})

describe('security headers', () => {
  test('configures baseline browser hardening headers for all routes', async () => {
    const rules = await nextConfig.headers?.()
    const headerMap = new Map(securityHeaders.map(header => [header.key, header.value]))

    expect(rules?.[0]?.source).toBe('/:path*')
    expect(headerMap.get('Content-Security-Policy')).toContain("default-src 'self'")
    expect(headerMap.get('Content-Security-Policy')).toContain("frame-ancestors 'none'")
    expect(headerMap.get('X-Content-Type-Options')).toBe('nosniff')
    expect(headerMap.get('X-Frame-Options')).toBe('DENY')
    expect(headerMap.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
    expect(headerMap.get('Permissions-Policy')).toContain('geolocation=()')
  })
})

describe('shared rate limiter', () => {
  test('blocks requests over the configured bucket limit', () => {
    const options = { key: 'user-1', bucket: 'academy_tutor', limit: 2, windowMs: 60_000, now: 1_000 }

    expect(() => assertMemoryRateLimit(options)).not.toThrow()
    expect(() => assertMemoryRateLimit({ ...options, now: 2_000 })).not.toThrow()
    expect(() => assertMemoryRateLimit({ ...options, now: 3_000 })).toThrow(RateLimitError)
  })

  test('separates users and buckets', () => {
    const options = { key: 'user-1', bucket: 'academy_tutor', limit: 1, windowMs: 60_000, now: 1_000 }

    assertMemoryRateLimit(options)

    expect(() => assertMemoryRateLimit({ ...options, key: 'user-2' })).not.toThrow()
    expect(() => assertMemoryRateLimit({ ...options, bucket: 'speaking_upload_issue' })).not.toThrow()
  })
})

describe('legacy IELTS attempt helper guard', () => {
  test('production IELTS attempt routes do not import in-memory attempt helpers', () => {
    const routeFiles = [
      'src/app/api/ielts/attempts/route.ts',
      'src/app/api/ielts/attempts/[id]/route.ts',
      'src/app/api/ielts/attempts/[id]/submit/route.ts',
    ]
    const legacyHelpers = ['createAttempt', 'getAttempt', 'autosaveAttempt', 'submitAttempt', 'listResults']

    for (const file of routeFiles) {
      const source = readFileSync(join(process.cwd(), file), 'utf8')
      for (const helper of legacyHelpers) {
        expect(source).not.toMatch(new RegExp(`\\b${helper}\\b`))
      }
    }
  })
})
