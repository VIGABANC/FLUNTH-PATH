import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const root = process.cwd()
const skippedDirs = new Set(['.git', '.next', 'node_modules', 'playwright-report', 'test-results'])
const skippedFiles = new Set(['ci-dangerous-sink-scan.mjs'])
const scannedExtensions = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs'])
const patterns = [
  /dangerouslySetInnerHTML/,
  /\beval\s*\(/,
  /\bnew\s+Function\s*\(/,
  /\.innerHTML\s*=/,
  /\bdocument\.write\s*\(/,
]

const findings = []

function extensionOf(path) {
  const match = path.match(/\.[^.]+$/)
  return match?.[0] ?? ''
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
    if (skippedFiles.has(entry) || !scannedExtensions.has(extensionOf(path))) continue
    const text = readFileSync(path, 'utf8')
    const lines = text.split(/\r?\n/)
    lines.forEach((line, index) => {
      if (patterns.some(pattern => pattern.test(line))) {
        findings.push(`${relative(root, path)}:${index + 1}`)
      }
    })
  }
}

walk(root)

if (findings.length) {
  console.error('Dangerous browser/code execution sinks found:')
  for (const finding of findings) console.error(`- ${finding}`)
  process.exit(1)
}

console.log('Dangerous sink scan passed.')
