import { createClient } from '@supabase/supabase-js'
import { createHash } from 'node:crypto'

export const SPEAKING_RECORDINGS_BUCKET = 'speaking-recordings'
export const LISTENING_AUDIO_BUCKET = 'listening-audio'
export const SIGNED_PLAYBACK_SECONDS = 60

export const ACCEPTED_RECORDING_MIME_TYPES = [
  'audio/webm',
  'audio/webm;codecs=opus',
  'audio/mp4',
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
]

export const MAX_RECORDING_BYTES = 25 * 1024 * 1024
export const MAX_RECORDING_SECONDS = 12 * 60

export function createStorageAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceRoleKey) {
    throw new Error('Supabase service role storage is not configured')
  }
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

export function buildRecordingPath(userId: string, submissionId: string, mimeType: string) {
  const extension = mimeType.includes('wav')
    ? 'wav'
    : mimeType.includes('mpeg')
      ? 'mp3'
      : mimeType.includes('mp4')
        ? 'm4a'
        : mimeType.includes('ogg')
          ? 'ogg'
          : 'webm'
  return `${userId}/${submissionId}/recording.${extension}`
}

export function assertUserOwnsStoragePath(userId: string, objectPath: string) {
  if (!objectPath.startsWith(`${userId}/`)) {
    throw new Error('Cross-user recording access is not allowed')
  }
}

export function hashUploadToken(token: string) {
  return cryptoSafeHash(token)
}

function cryptoSafeHash(value: string) {
  return createHash('sha256').update(value).digest('hex')
}

export async function assertPrivateObjectExists(bucket: string, objectPath: string, expectedBytes?: number | null) {
  const storage = createStorageAdminClient()
  const { data, error } = await storage.storage.from(bucket).download(objectPath)
  if (error || !data) {
    throw new Error('Uploaded recording was not found. Please retry the upload.')
  }
  if (expectedBytes && data.size !== expectedBytes) {
    throw new Error('Uploaded recording size does not match the issued upload request.')
  }
  return {
    size: data.size,
    type: data.type,
  }
}

export async function createSignedPlaybackUrl(bucket: string, objectPath: string, expiresIn = SIGNED_PLAYBACK_SECONDS) {
  const storage = createStorageAdminClient()
  const { data, error } = await storage.storage.from(bucket).createSignedUrl(objectPath, expiresIn)
  if (error || !data?.signedUrl) {
    throw new Error(error?.message ?? 'Could not create signed playback URL')
  }
  return {
    signedUrl: data.signedUrl,
    expiresIn,
    expiresAt: new Date(Date.now() + expiresIn * 1000).toISOString(),
  }
}

export async function removePrivateAudio(bucket: string, objectPath: string) {
  const storage = createStorageAdminClient()
  const { error } = await storage.storage.from(bucket).remove([objectPath])
  if (error) throw new Error(error.message)
}
