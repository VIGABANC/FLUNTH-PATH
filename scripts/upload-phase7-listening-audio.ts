import * as dotenv from 'dotenv'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { createClient } from '@supabase/supabase-js'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { PHASE7_LISTENING_SEEDS } from '../prisma/phase7-seed'

dotenv.config({ path: '.env.local' })
dotenv.config()

const dryRun = process.argv.includes('--dry-run')
const assetDir = path.resolve('prisma/seed-assets/listening')
const bucket = 'listening-audio'

function requiredEnv(name: string) {
  const value = process.env[name]
  if (!value || value.includes('your-') || value.includes('placeholder')) {
    throw new Error(`${name} is not configured`)
  }
  return value
}

async function main() {
  const files = PHASE7_LISTENING_SEEDS.map(seed => {
    const filePath = path.join(assetDir, `${seed.slug}.wav`)
    if (!existsSync(filePath)) {
      throw new Error(`Missing ${filePath}. Run npm run phase7:audio:generate first.`)
    }
    const buffer = readFileSync(filePath)
    return {
      seed,
      filePath,
      objectPath: `phase7/listening/${seed.slug}.wav`,
      bytes: statSync(filePath).size,
      checksum: createHash('sha256').update(buffer).digest('hex'),
      buffer,
    }
  })

  if (dryRun) {
    console.log(`Dry run: ${files.length} files are ready for private upload to ${bucket}.`)
    for (const file of files) {
      console.log(`- ${file.objectPath}: ${file.bytes} bytes, sha256=${file.checksum}`)
    }
    return
  }

  const supabase = createClient(requiredEnv('NEXT_PUBLIC_SUPABASE_URL'), requiredEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const bucketResult = await supabase.storage.createBucket(bucket, { public: false })
  if (bucketResult.error && !bucketResult.error.message.toLowerCase().includes('already exists')) {
    throw bucketResult.error
  }

  const prisma = new PrismaClient({ adapter: new PrismaPg(requiredEnv('DATABASE_URL')) })

  try {
    for (const file of files) {
      const { error } = await supabase.storage.from(bucket).upload(file.objectPath, file.buffer, {
        contentType: 'audio/wav',
        upsert: true,
      })
      if (error) throw error

      await prisma.audioAsset.updateMany({
        where: { objectPath: file.objectPath },
        data: {
          bucket,
          mimeType: 'audio/wav',
          sizeBytes: file.bytes,
          checksum: file.checksum,
          rightsStatus: 'LICENSED',
          rightsSummary: 'Original FluentPath script rendered as private learning audio from licensed/local TTS or studio voice.',
        },
      })
      console.log(`Uploaded ${file.objectPath}`)
    }
  } finally {
    await prisma.$disconnect()
  }
}

main().catch(error => {
  console.error(error.message)
  process.exit(1)
})
