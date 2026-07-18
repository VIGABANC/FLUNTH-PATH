import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { generatePhase11ContentBank } from '../../../src/lib/ielts/phase11-content-bank'

const outputDir = path.resolve('prisma/seed-assets/ielts-phase11/listening')
mkdirSync(outputDir, { recursive: true })

const psScript = `
Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$fallbackReason = $null
$voices = $synth.GetInstalledVoices() | Where-Object { $_.Enabled }
$englishVoice = $voices |
  Where-Object { $_.VoiceInfo.Culture.Name -like 'en-*' } |
  Sort-Object @{ Expression = { if ($_.VoiceInfo.Name -eq 'Microsoft Zira Desktop') { 0 } else { 1 } } }, VoiceInfo.Name |
  Select-Object -First 1
if ($englishVoice) {
  try {
    $synth.SelectVoice($englishVoice.VoiceInfo.Name)
  } catch {
    $fallbackReason = "English voice token was visible but not selectable: $($_.Exception.Message)"
  }
} else {
  $fallbackReason = 'No enabled English voice token was visible to System.Speech.'
}
$synth.Rate = 0
$synth.Volume = 100
$synth.SetOutputToWaveFile($env:FP_OUT)
$synth.Speak($env:FP_TEXT)
$info = $synth.Voice
$synth.Dispose()
[pscustomobject]@{
  voiceName = $info.Name
  culture = $info.Culture.Name
  fallbackReason = $fallbackReason
} | ConvertTo-Json -Compress
`

const bank = generatePhase11ContentBank()
const listeningAssets = bank.assets.filter(asset => asset.kind === 'audio').slice(0, 20)
const manifest = []

for (const asset of listeningAssets) {
  const filePath = path.join(outputDir, `${asset.id}.wav`)
  const result = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript], {
    encoding: 'utf8',
    env: {
      ...process.env,
      FP_OUT: filePath,
      FP_TEXT: asset.transcript ?? `${asset.title}. This is an original FluentPath listening practice recording.`,
    },
  })
  if (result.status !== 0) {
    throw new Error(`Could not generate ${asset.id}: ${result.stderr || result.stdout}`)
  }
  const buffer = readFileSync(filePath)
  const voiceInfo = JSON.parse(result.stdout.trim()) as { voiceName: string; culture: string; fallbackReason?: string | null }
  manifest.push({
    id: asset.id,
    title: asset.title,
    filePath: path.relative(process.cwd(), filePath).replaceAll('\\', '/'),
    storageKey: asset.storageKey,
    bytes: statSync(filePath).size,
    sha256: createHash('sha256').update(buffer).digest('hex'),
    voiceName: voiceInfo.voiceName,
    culture: voiceInfo.culture,
    fallbackReason: voiceInfo.fallbackReason ?? null,
    rightsStatus: asset.rightsStatus,
    provenance: asset.provenance.replace('synthetic asset placeholder', 'local synthetic audio rendering'),
  })
}

writeFileSync(
  path.join(outputDir, 'manifest.json'),
  `${JSON.stringify({
    generatedAt: new Date().toISOString(),
    provider: 'windows-sapi',
    limitation: 'Local SAPI generation uses installed English voices; accent variety depends on the workstation voice inventory.',
    assets: manifest,
  }, null, 2)}\n`,
)

console.log(JSON.stringify({ status: 'ok', generated: manifest.length, outputDir: path.relative(process.cwd(), outputDir) }, null, 2))
