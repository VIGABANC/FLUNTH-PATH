import { readFileSync } from 'node:fs'
import path from 'node:path'

type Manifest = {
  provider: string
  assets: Array<{
    slug: string
    expectedAccent: string
    requestedCulture: string
    actualCulture: string
    voiceMatchedRequestedCulture: boolean
    voices?: Array<{ speaker: string; voiceName: string; culture: string }>
  }>
}

const manifestPath = path.resolve('prisma/seed-assets/listening/manifest.json')
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as Manifest

const allVoices = manifest.assets.flatMap(asset => asset.voices?.length
  ? asset.voices.map(voice => ({ ...voice, slug: asset.slug }))
  : [{ speaker: 'Unknown', voiceName: asset.actualCulture, culture: asset.actualCulture, slug: asset.slug }]
)

const hasBritish = allVoices.some(voice => voice.culture === 'en-GB')
const hasAmerican = allVoices.some(voice => voice.culture === 'en-US')
const mismatched = manifest.assets.filter(asset => !asset.voiceMatchedRequestedCulture)

console.log(`Phase 7 listening audio provider: ${manifest.provider}`)
console.log(`Detected voice cultures: ${[...new Set(allVoices.map(voice => voice.culture))].join(', ')}`)

if (!hasBritish || !hasAmerican || mismatched.length > 0) {
  if (!hasBritish) console.error('Missing en-GB/British voice coverage.')
  if (!hasAmerican) console.error('Missing en-US/American voice coverage.')
  for (const asset of mismatched) {
    console.error(`${asset.slug}: requested ${asset.requestedCulture}, generated ${asset.actualCulture}`)
  }
  process.exit(1)
}

console.log('Phase 7 listening audio voice coverage is valid.')
