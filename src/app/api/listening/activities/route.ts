import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const level = searchParams.get('level')
    const ielts = searchParams.get('ielts')

    const where: Record<string, unknown> = { status: 'PUBLISHED' }
    if (level && ['A1', 'A2', 'B1', 'B2'].includes(level)) where.cefrLevel = level
    if (ielts === 'true') where.isIeltsStyle = true

    const activities = await prisma.listeningActivity.findMany({
      where,
      orderBy: [{ cefrLevel: 'asc' }, { orderIndex: 'asc' }],
      select: {
        id: true,
        slug: true,
        cefrLevel: true,
        title: true,
        description: true,
        topic: true,
        setting: true,
        objectives: true,
        isIeltsStyle: true,
        ieltsSection: true,
        versions: {
          where: { status: 'PUBLISHED' },
          orderBy: { version: 'desc' },
          take: 1,
          select: {
            id: true,
            version: true,
            durationMs: true,
            speakerMetadata: true,
            questions: { select: { id: true } },
          },
        },
        attempts: {
          where: { userId: user.id },
          orderBy: { startedAt: 'desc' },
          take: 1,
          select: { score: true, completedAt: true },
        },
      },
    })

    return NextResponse.json({
      activities: activities.map(activity => ({
        ...activity,
        currentVersion: activity.versions[0] ?? null,
        questionCount: activity.versions[0]?.questions.length ?? 0,
        lastAttempt: activity.attempts[0] ?? null,
        versions: undefined,
        attempts: undefined,
      })),
    })
  } catch (error) {
    console.error('[listening/activities]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
