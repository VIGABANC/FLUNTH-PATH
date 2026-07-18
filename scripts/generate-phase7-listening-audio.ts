import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { PHASE7_LISTENING_SEEDS } from '../prisma/phase7-seed'

const outputDir = path.resolve('prisma/seed-assets/listening')
mkdirSync(outputDir, { recursive: true })

const voicePreferenceByRegion: Record<string, string> = {
  GB: 'en-GB',
  US: 'en-US',
  'GB/US': 'en-GB',
}

const rateByLevel: Record<string, number> = {
  A1: -3,
  A2: -2,
  B1: -1,
  B2: 0,
}

type GeneratedAsset = {
  slug: string
  level: string
  expectedAccent: string
  provider: 'azure' | 'windows-sapi'
  requestedCulture: string
  actualVoiceName: string
  actualCulture: string
  voices: Array<{ speaker: string; voiceName: string; culture: string }>
  voiceMatchedRequestedCulture: boolean
  filePath: string
  objectPath: string
  bytes: number
  sha256: string
}

const azureVoices: Record<string, string[]> = {
  GB: ['en-GB-SoniaNeural', 'en-GB-RyanNeural', 'en-GB-LibbyNeural'],
  US: ['en-US-JennyNeural', 'en-US-GuyNeural', 'en-US-AriaNeural'],
  'GB/US': ['en-GB-SoniaNeural', 'en-US-GuyNeural', 'en-GB-LibbyNeural'],
}

const psScript = `
Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$requestedCulture = $env:FP_CULTURE
$voice = $synth.GetInstalledVoices() |
  Where-Object { $_.Enabled -and $_.VoiceInfo.Culture.Name -eq $requestedCulture } |
  Select-Object -First 1
if (-not $voice) {
  $voice = $synth.GetInstalledVoices() |
    Where-Object { $_.Enabled -and $_.VoiceInfo.Culture.Name -like 'en-*' } |
    Select-Object -First 1
}
if (-not $voice) {
  $voice = $synth.GetInstalledVoices() | Where-Object { $_.Enabled } | Select-Object -First 1
}
if ($voice) {
  $synth.SelectVoice($voice.VoiceInfo.Name)
}
$synth.Rate = [int]$env:FP_RATE
$synth.Volume = 100
$synth.SetOutputToWaveFile($env:FP_OUT)
$synth.Speak($env:FP_TEXT)
$info = $synth.Voice
$synth.Dispose()
[pscustomobject]@{
  voiceName = $info.Name
  culture = $info.Culture.Name
  requestedCulture = $requestedCulture
  matched = $info.Culture.Name -eq $requestedCulture
} | ConvertTo-Json -Compress
`

function listeningText(seed: (typeof PHASE7_LISTENING_SEEDS)[number]) {
  return seed.segments
    .map(([speaker, , , text]) => `${speaker}. ${text}`)
    .join(' ')
}

function xmlEscape(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function cultureFromVoiceName(voiceName: string) {
  const match = voiceName.match(/^([a-z]{2}-[A-Z]{2})-/)
  return match?.[1] ?? 'unknown'
}

function shouldUseAzure() {
  const requested = process.env.PHASE7_TTS_PROVIDER?.toLowerCase()
  if (requested === 'sapi' || requested === 'windows-sapi') return false
  if (requested === 'azure') return true
  return !!process.env.AZURE_SPEECH_KEY && !!process.env.AZURE_SPEECH_REGION
}

async function synthesizeWithAzure(seed: (typeof PHASE7_LISTENING_SEEDS)[number], filePath: string) {
  const key = process.env.AZURE_SPEECH_KEY
  const region = process.env.AZURE_SPEECH_REGION
  if (!key || !region) throw new Error('AZURE_SPEECH_KEY and AZURE_SPEECH_REGION are required for Azure TTS')

  const voiceNames = azureVoices[seed.region] ?? azureVoices.US
  const speakerVoice = new Map(seed.speakers.map((speaker, index) => [speaker, voiceNames[index % voiceNames.length]]))
  const ssmlSegments = seed.segments.map(([speaker, , , text]) => {
    const voiceName = speakerVoice.get(speaker) ?? voiceNames[0]
    const culture = cultureFromVoiceName(voiceName)
    return `<voice name="${voiceName}" xml:lang="${culture}"><s>${xmlEscape(`${speaker}. ${text}`)}</s></voice>`
  }).join('<break time="250ms"/>')

  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US">${ssmlSegments}</speak>`
  const response = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': key,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'riff-24khz-16bit-mono-pcm',
      'User-Agent': 'FluentPathPhase7AudioGenerator',
    },
    body: ssml,
  })

  if (!response.ok) {
    throw new Error(`Azure TTS failed for ${seed.slug}: ${response.status} ${await response.text()}`)
  }

  const audio = Buffer.from(await response.arrayBuffer())
  writeFileSync(filePath, audio)
  const voices = seed.speakers.map(speaker => {
    const voiceName = speakerVoice.get(speaker) ?? voiceNames[0]
    return { speaker, voiceName, culture: cultureFromVoiceName(voiceName) }
  })
  return {
    provider: 'azure' as const,
    voiceName: [...new Set(voices.map(voice => voice.voiceName))].join(', '),
    culture: [...new Set(voices.map(voice => voice.culture))].join('/'),
    requestedCulture: voicePreferenceByRegion[seed.region] ?? 'en-US',
    matched: seed.region === 'GB/US'
      ? voices.some(voice => voice.culture === 'en-GB') && voices.some(voice => voice.culture === 'en-US')
      : voices.every(voice => voice.culture === (voicePreferenceByRegion[seed.region] ?? 'en-US')),
    voices,
  }
}

function synthesizeWithSapi(seed: (typeof PHASE7_LISTENING_SEEDS)[number], filePath: string) {
  const requestedCulture = voicePreferenceByRegion[seed.region] ?? 'en-US'
  const result = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript], {
    encoding: 'utf8',
    env: {
      ...process.env,
      FP_CULTURE: requestedCulture,
      FP_RATE: String(rateByLevel[seed.level] ?? 0),
      FP_OUT: filePath,
      FP_TEXT: listeningText(seed),
    },
  })

  if (result.status !== 0) {
    throw new Error(`Could not generate ${seed.slug}: ${result.stderr || result.stdout}`)
  }

  const voiceInfo = JSON.parse(result.stdout.trim()) as {
    voiceName: string
    culture: string
    requestedCulture: string
    matched: boolean
  }

  return {
    provider: 'windows-sapi' as const,
    voiceName: voiceInfo.voiceName,
    culture: voiceInfo.culture,
    requestedCulture: voiceInfo.requestedCulture,
    matched: voiceInfo.matched,
    voices: seed.speakers.map(speaker => ({ speaker, voiceName: voiceInfo.voiceName, culture: voiceInfo.culture })),
  }
}

async function main() {
  const manifest: GeneratedAsset[] = []
  const provider = shouldUseAzure() ? 'azure' : 'windows-sapi'

  for (const seed of PHASE7_LISTENING_SEEDS) {
    const requestedCulture = voicePreferenceByRegion[seed.region] ?? 'en-US'
    const filePath = path.join(outputDir, `${seed.slug}.wav`)
    const voiceInfo = provider === 'azure'
      ? await synthesizeWithAzure(seed, filePath)
      : synthesizeWithSapi(seed, filePath)
    const buffer = readFileSync(filePath)
    const sha256 = createHash('sha256').update(buffer).digest('hex')
    const bytes = statSync(filePath).size

    manifest.push({
      slug: seed.slug,
      level: seed.level,
      expectedAccent: seed.accent,
      provider: voiceInfo.provider,
      requestedCulture,
      actualVoiceName: voiceInfo.voiceName,
      actualCulture: voiceInfo.culture,
      voices: voiceInfo.voices,
      voiceMatchedRequestedCulture: voiceInfo.matched,
      filePath: path.relative(process.cwd(), filePath).replaceAll('\\', '/'),
      objectPath: `phase7/listening/${seed.slug}.wav`,
      bytes,
      sha256,
    })
  }

  writeFileSync(
    path.join(outputDir, 'manifest.json'),
    `${JSON.stringify({
      generatedAt: new Date().toISOString(),
      provider,
      rights: provider === 'azure'
        ? 'Original FluentPath scripts rendered with Azure Speech neural TTS under the configured Azure account for private learning audio.'
        : 'Original FluentPath scripts rendered locally with installed system TTS voices for private learning audio.',
      assets: manifest,
    }, null, 2)}\n`
  )

  console.log(`Generated ${manifest.length} Phase 7 listening WAV files in ${path.relative(process.cwd(), outputDir)}`)
  for (const asset of manifest) {
    const voiceNote = asset.voiceMatchedRequestedCulture
      ? `${asset.actualVoiceName} (${asset.actualCulture})`
      : `${asset.actualVoiceName} (${asset.actualCulture}) fallback for requested ${asset.requestedCulture}`
    console.log(`- ${asset.slug}: ${asset.bytes} bytes, ${voiceNote}`)
  }
}

main().catch(error => {
  console.error(error.message)
  process.exit(1)
})
