import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { createSignedPlaybackUrl } from '@/lib/speaking/storage'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ assetId: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const { assetId } = await params
    const asset = await prisma.audioAsset.findUnique({ where: { id: assetId } })
    if (!asset || asset.deletedAt) return NextResponse.json({ error: 'Audio asset not found' }, { status: 404 })

    if (asset.accessLevel === 'PRIVATE_USER_RECORDING' && asset.ownerId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const signed = await createSignedPlaybackUrl(asset.bucket, asset.objectPath)
    return NextResponse.json({
      ...signed,
      rightsStatus: asset.rightsStatus,
      rightsSummary: asset.rightsSummary,
      attribution: asset.attribution,
    })
  } catch (error: any) {
    console.error('[listening/audio/[assetId]]', error)
    return NextResponse.json({ error: error.message ?? 'Could not create signed URL' }, { status: 503 })
  }
}
