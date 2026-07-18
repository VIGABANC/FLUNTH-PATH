import { NextRequest, NextResponse } from 'next/server'

import { getCurrentUser } from '@/lib/auth'
import { deleteTutorHistory, listTutorThreads } from '@/lib/analytics/tutor-store'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const user = await getCurrentUser().catch(() => null)
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const userId = user.id
  return NextResponse.json({
    threads: listTutorThreads(userId),
    privacyNotice: 'Only your tutor thread summaries are returned. Other learners are isolated server-side.',
  })
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser().catch(() => null)
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const userId = user.id
  const threadId = req.nextUrl.searchParams.get('threadId') ?? undefined
  const deleted = deleteTutorHistory(userId, threadId)

  await persistDelete(userId, threadId).catch(() => undefined)

  return NextResponse.json({
    deleted,
    scope: threadId ? 'thread' : 'all',
    privacyNotice: 'Tutor history deletion is scoped to the signed-in learner.',
  })
}

async function persistDelete(userId: string, threadId?: string) {
  const client = prisma as any
  if (!client.tutorThread) return
  await client.tutorThread.deleteMany({ where: { userId, ...(threadId ? { id: threadId } : {}) } })
}
