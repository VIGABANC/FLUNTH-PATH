const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^192\.168\./,
  /^169\.254\./,
  /^0\./,
  /^::1$/i,
  /^fc00:/i,
  /^fd00:/i,
  /^fe80:/i,
]

export type UrlAllowlistResult = {
  ok: boolean
  normalizedUrl?: string
  reason?: string
}

export function validateHttpsUrlForAllowedHosts(rawUrl: string, allowedHosts: readonly string[]): UrlAllowlistResult {
  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    return { ok: false, reason: 'Invalid URL.' }
  }

  if (parsed.protocol !== 'https:') {
    return { ok: false, reason: 'Only HTTPS URLs are allowed.' }
  }

  const hostname = parsed.hostname.toLowerCase()
  if (PRIVATE_HOST_PATTERNS.some(pattern => pattern.test(hostname))) {
    return { ok: false, reason: 'Private, loopback and link-local hosts are blocked.' }
  }

  if (!allowedHosts.some(host => hostname === host || hostname.endsWith(`.${host}`))) {
    return { ok: false, reason: 'Host is not in the approved allowlist.' }
  }

  parsed.hash = ''
  parsed.username = ''
  parsed.password = ''

  return { ok: true, normalizedUrl: parsed.toString() }
}

export function assertOfficialIeltsUrl(rawUrl: string) {
  const result = validateHttpsUrlForAllowedHosts(rawUrl, ['ielts.org'])
  if (!result.ok || !result.normalizedUrl) {
    throw new Error(result.reason ?? 'Official IELTS URL rejected.')
  }
  return result.normalizedUrl
}
