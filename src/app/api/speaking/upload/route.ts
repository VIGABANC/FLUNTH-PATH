import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { assertRateLimit, RateLimitError } from '@/lib/security/rate-limit'
import {
  ACCEPTED_RECORDING_MIME_TYPES,
  MAX_RECORDING_BYTES,
  MAX_RECORDING_SECONDS,
  SPEAKING_RECORDINGS_BUCKET,
  assertPrivateObjectExists,
  assertUserOwnsStoragePath,
  buildRecordingPath,
  createStorageAdminClient,
  hashUploadToken,
} from '@/lib/speaking/storage'

const IssueUploadSchema = z.object({
  action: z.literal('issue_upload'),
  taskSlug: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number().int().positive().max(MAX_RECORDING_BYTES),
  durationMs: z.number().int().positive().max(MAX_RECORDING_SECONDS * 1000),
  consentToRecord: z.literal(true),
  retentionDays: z.number().int().min(1).max(365).default(30),
})

const CompleteUploadSchema = z.object({
  action: z.literal('complete_upload'),
  submissionId: z.string(),
  objectPath: z.string(),
  uploadToken: z.string().min(8),
})

const TranscriptOnlySchema = z.object({
  action: z.literal('create_transcript_submission'),
  taskSlug: z.string(),
  transcript: z.string().min(1).max(12000),
})

const RequestSchema = z.discriminatedUnion('action', [IssueUploadSchema, CompleteUploadSchema, TranscriptOnlySchema])

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const parsed = RequestSchema.safeParse(await req.json())
    if (!parsed.success) return NextResponse.json({ error: 'Invalid request', details: parsed.error }, { status: 400 })
    const data = parsed.data

    if (data.action === 'issue_upload') {
      await assertRateLimit({
        key: user.id,
        bucket: 'speaking_upload_issue',
        limit: 10,
        windowMs: 10 * 60_000,
        durable: { userId: user.id, feature: 'rate:speaking_upload_issue' },
      })

      if (!ACCEPTED_RECORDING_MIME_TYPES.includes(data.mimeType)) {
        return NextResponse.json({ error: 'Unsupported audio type' }, { status: 415 })
      }

      const task = await prisma.speakingTask.findUnique({
        where: { slug: data.taskSlug, status: 'PUBLISHED' },
        include: { versions: { where: { status: 'PUBLISHED' }, orderBy: { version: 'desc' }, take: 1 } },
      })
      const taskVersion = task?.versions[0]
      if (!task || !taskVersion) return NextResponse.json({ error: 'Task not found' }, { status: 404 })

      const submission = await prisma.speakingSubmission.create({
        data: {
          userId: user.id,
          taskId: task.id,
          taskVersionId: taskVersion.id,
          taskVersion: taskVersion.version,
          status: 'UPLOAD_ISSUED',
          mimeType: data.mimeType,
          sizeBytes: data.sizeBytes,
          durationMs: data.durationMs,
          consentToRecord: data.consentToRecord,
          retentionDays: data.retentionDays,
          deleteAudioAfter: new Date(Date.now() + data.retentionDays * 24 * 60 * 60 * 1000),
        },
      })

      const objectPath = buildRecordingPath(user.id, submission.id, data.mimeType)
      const storage = createStorageAdminClient()
      const { data: signed, error } = await storage.storage.from(SPEAKING_RECORDINGS_BUCKET).createSignedUploadUrl(objectPath)
      if (error || !signed?.signedUrl) throw new Error(error?.message ?? 'Could not create signed upload URL')

      await prisma.speakingSubmission.update({
        where: { id: submission.id },
        data: {
          storagePath: objectPath,
          uploadTokenHash: hashUploadToken(signed.token),
          uploadExpiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
        },
      })

      return NextResponse.json({
        submissionId: submission.id,
        bucket: SPEAKING_RECORDINGS_BUCKET,
        objectPath,
        signedUploadUrl: signed.signedUrl,
        uploadToken: signed.token,
        expiresInSeconds: 7200,
      })
    }

    if (data.action === 'create_transcript_submission') {
      const task = await prisma.speakingTask.findUnique({
        where: { slug: data.taskSlug, status: 'PUBLISHED' },
        include: { versions: { where: { status: 'PUBLISHED' }, orderBy: { version: 'desc' }, take: 1 } },
      })
      const taskVersion = task?.versions[0]
      if (!task || !taskVersion) return NextResponse.json({ error: 'Task not found' }, { status: 404 })

      const submission = await prisma.speakingSubmission.create({
        data: {
          userId: user.id,
          taskId: task.id,
          taskVersionId: taskVersion.id,
          taskVersion: taskVersion.version,
          status: 'UPLOADED',
          learnerTranscriptCorrection: data.transcript,
          transcriptEditable: true,
          consentToRecord: false,
        },
      })

      return NextResponse.json({ submission })
    }

    assertUserOwnsStoragePath(user.id, data.objectPath)
    const submission = await prisma.speakingSubmission.findFirst({
      where: { id: data.submissionId, userId: user.id, storagePath: data.objectPath, status: 'UPLOAD_ISSUED' },
    })
    if (!submission) return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
    if (!submission.uploadTokenHash || submission.uploadTokenHash !== hashUploadToken(data.uploadToken)) {
      return NextResponse.json({ error: 'Upload token is invalid' }, { status: 403 })
    }
    if (!submission.uploadExpiresAt || submission.uploadExpiresAt < new Date()) {
      return NextResponse.json({ error: 'Upload token expired. Start a new recording upload.' }, { status: 410 })
    }

    const uploaded = await assertPrivateObjectExists(SPEAKING_RECORDINGS_BUCKET, data.objectPath, submission.sizeBytes)

    const audioAsset = await prisma.audioAsset.create({
      data: {
        ownerId: user.id,
        bucket: SPEAKING_RECORDINGS_BUCKET,
        objectPath: data.objectPath,
        accessLevel: 'PRIVATE_USER_RECORDING',
        mimeType: uploaded.type || submission.mimeType || 'audio/webm',
        sizeBytes: uploaded.size,
        durationMs: submission.durationMs,
        rightsStatus: 'LICENSED',
        rightsSummary: 'Private learner recording. The learner owns access; FluentPath stores it only for practice feedback.',
        speakerCount: 1,
      },
    })

    const updated = await prisma.speakingSubmission.update({
      where: { id: submission.id },
      data: {
        audioAssetId: audioAsset.id,
        status: 'UPLOADED',
        uploadedAt: new Date(),
      },
    })

    return NextResponse.json({ submission: updated })
  } catch (error: any) {
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: error.message },
        { status: 429, headers: { 'Retry-After': String(error.retryAfterSeconds) } },
      )
    }
    console.error('[speaking/upload]', error)
    return NextResponse.json({ error: error.message ?? 'Upload setup failed' }, { status: 500 })
  }
}
