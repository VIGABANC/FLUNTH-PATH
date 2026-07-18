import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { assertUserOwnsStoragePath, removePrivateAudio } from '@/lib/speaking/storage'

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const { id } = await params
    const submission = await prisma.speakingSubmission.findFirst({
      where: { id, userId: user.id },
      include: { audioAsset: true },
    })
    if (!submission || !submission.audioAsset) return NextResponse.json({ error: 'Recording not found' }, { status: 404 })
    assertUserOwnsStoragePath(user.id, submission.audioAsset.objectPath)

    await removePrivateAudio(submission.audioAsset.bucket, submission.audioAsset.objectPath)
    await prisma.$transaction([
      prisma.audioAsset.update({
        where: { id: submission.audioAsset.id },
        data: { deletedAt: new Date() },
      }),
      prisma.speakingSubmission.update({
        where: { id: submission.id },
        data: { status: 'DELETED', deletedAt: new Date() },
      }),
    ])

    return NextResponse.json({ ok: true })
  } catch (error: any) {
    console.error('[speaking/delete-audio]', error)
    return NextResponse.json({ error: error.message ?? 'Audio deletion failed' }, { status: 500 })
  }
}
