import { readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, join, relative } from 'node:path'

const root = process.cwd()
const skippedDirs = new Set(['.git', '.next', 'node_modules', 'playwright-report', 'test-results'])
const skippedFiles = new Set(['package-lock.json', 'npm-audit.json', 'npm-audit-final.json'])
const scannedExtensions = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.json', '.yml', '.yaml'])
const secretPatterns = [
  /AKIA[0-9A-Z]{16}/,
  /-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
  /sk_live_[0-9A-Za-z]+/,
  /SG\.[0-9A-Za-z_-]+\.[0-9A-Za-z_-]+/,
  /ghp_[0-9A-Za-z]{20,}/,
  /github_pat_[0-9A-Za-z_]{20,}/,
  /xox[baprs]-[0-9A-Za-z-]+/,
  /AIza[0-9A-Za-z_-]{20,}/,
  /[a-z]+:\/\/[^:\s]+:[^@\s]+@/,
]

const findings = []

function extensionOf(path) {
  const match = path.match(/\.[^.]+$/)
  return match?.[0] ?? ''
}

function shouldSkipFile(path) {
  const name = basename(path)
  return name.startsWith('.env') || skippedFiles.has(name)
}

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (skippedDirs.has(entry)) continue
    const path = join(dir, entry)
    const stat = statSync(path)
    if (stat.isDirectory()) {
      walk(path)
      continue
    }
    if (shouldSkipFile(path) || !scannedExtensions.has(extensionOf(path))) continue
    const text = readFileSync(path, 'utf8')
    const lines = text.split(/\r?\n/)
    lines.forEach((line, index) => {
      if (secretPatterns.some(pattern => pattern.test(line))) {
        findings.push(`${relative(root, path)}:${index + 1}:REDACTED_MATCH`)
      }
    })
  }
}

walk(root)

if (findings.length) {
  console.error('Potential secret patterns found; values redacted:')
  for (const finding of findings) console.error(`- ${finding}`)
  process.exit(1)
}

console.log('Redacted secret pattern scan passed.')
