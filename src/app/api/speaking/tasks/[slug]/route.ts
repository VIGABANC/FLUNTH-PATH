import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const { slug } = await params
    const task = await prisma.speakingTask.findUnique({
      where: { slug, status: 'PUBLISHED' },
      include: {
        versions: {
          where: { status: 'PUBLISHED' },
          orderBy: { version: 'desc' },
          take: 1,
        },
      },
    })
    const currentVersion = task?.versions[0]
    if (!task || !currentVersion) return NextResponse.json({ error: 'Speaking task not found' }, { status: 404 })

    return NextResponse.json({
      task: {
        ...task,
        versions: undefined,
        currentVersion,
      },
    })
  } catch (error) {
    console.error('[speaking/tasks/[slug]]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
