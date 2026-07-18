import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { assertUserOwnsStoragePath, createSignedPlaybackUrl } from '@/lib/speaking/storage'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const { id } = await params
    const submission = await prisma.speakingSubmission.findFirst({
      where: { id, userId: user.id },
      include: { audioAsset: true },
    })
    if (!submission || !submission.audioAsset || submission.deletedAt || submission.audioAsset.deletedAt) {
      return NextResponse.json({ error: 'Recording not found' }, { status: 404 })
    }

    assertUserOwnsStoragePath(user.id, submission.audioAsset.objectPath)
    const signed = await createSignedPlaybackUrl(submission.audioAsset.bucket, submission.audioAsset.objectPath)
    return NextResponse.json(signed)
  } catch (error: any) {
    console.error('[speaking/playback]', error)
    return NextResponse.json({ error: error.message ?? 'Could not create playback URL' }, { status: 403 })
  }
}
