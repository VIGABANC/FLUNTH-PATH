import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

function hasPackage(name) {
  try {
    require.resolve(name)
    return true
  } catch {
    return false
  }
}

function hasCommand(command) {
  const probe = process.platform === 'win32'
    ? spawnSync('where', [command], { stdio: 'ignore' })
    : spawnSync('command', ['-v', command], { shell: true, stdio: 'ignore' })
  return probe.status === 0
}

const checks = [
  ['@axe-core/playwright', hasPackage('@axe-core/playwright')],
  ['semgrep', hasCommand('semgrep')],
  ['gitleaks', hasCommand('gitleaks')],
  ['trufflehog', hasCommand('trufflehog')],
]

for (const [name, available] of checks) {
  console.log(`${available ? 'AVAILABLE' : 'SKIPPED'} ${name}`)
}

console.log('Future scanner probe completed. Install approved scanners to turn probes into enforced scan commands.')
