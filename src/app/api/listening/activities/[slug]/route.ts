import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const { slug } = await params
    const activity = await prisma.listeningActivity.findUnique({
      where: { slug, status: 'PUBLISHED' },
      include: {
        versions: {
          where: { status: 'PUBLISHED' },
          orderBy: { version: 'desc' },
          take: 1,
          include: {
            audioAsset: {
              select: {
                id: true,
                accessLevel: true,
                rightsStatus: true,
                rightsSummary: true,
                attribution: true,
                voiceAccent: true,
                voiceRegion: true,
                speakerCount: true,
              },
            },
            transcriptSegments: { orderBy: { orderIndex: 'asc' } },
            questions: { orderBy: { orderIndex: 'asc' } },
          },
        },
      },
    })

    const version = activity?.versions[0]
    if (!activity || !version) return NextResponse.json({ error: 'Listening activity not found' }, { status: 404 })

    return NextResponse.json({
      activity: {
        ...activity,
        versions: undefined,
        currentVersion: {
          ...version,
          questions: version.questions.map(question => ({
            id: question.id,
            type: question.type,
            prompt: question.prompt,
            instructions: question.instructions,
            options: question.options,
            points: question.points,
            wordLimit: question.wordLimit,
            segmentStartMs: question.segmentStartMs,
            segmentEndMs: question.segmentEndMs,
            targetSkill: question.targetSkill,
            orderIndex: question.orderIndex,
          })),
        },
      },
    })
  } catch (error) {
    console.error('[listening/activities/[slug]]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
