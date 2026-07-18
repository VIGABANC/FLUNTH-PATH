import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const level = searchParams.get('level')
    const mode = searchParams.get('mode')

    const where: Record<string, unknown> = { status: 'PUBLISHED' }
    if (level && ['A1', 'A2', 'B1', 'B2'].includes(level)) where.cefrLevel = level
    if (mode) where.mode = mode

    const tasks = await prisma.speakingTask.findMany({
      where,
      orderBy: [{ cefrLevel: 'asc' }, { orderIndex: 'asc' }],
      select: {
        id: true,
        slug: true,
        cefrLevel: true,
        mode: true,
        title: true,
        summary: true,
        versions: {
          where: { status: 'PUBLISHED' },
          orderBy: { version: 'desc' },
          take: 1,
          select: {
            id: true,
            version: true,
            responseSeconds: true,
            preparationSeconds: true,
            rubricMode: true,
            imageUrl: true,
          },
        },
        submissions: {
          where: { userId: user.id },
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { status: true, createdAt: true },
        },
      },
    })

    return NextResponse.json({
      tasks: tasks.map(task => ({
        ...task,
        currentVersion: task.versions[0] ?? null,
        lastSubmission: task.submissions[0] ?? null,
        versions: undefined,
        submissions: undefined,
      })),
    })
  } catch (error) {
    console.error('[speaking/tasks]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
