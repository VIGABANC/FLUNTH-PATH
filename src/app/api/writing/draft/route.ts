import { NextResponse } from 'next/server'
import { z } from 'zod'

import { getCurrentUser } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { ensureUserProfile } from '@/lib/user-profile'
import { countWritingWords } from '@/lib/writing/writing-pipeline'

const SaveDraftSchema = z.object({
  taskId: z.string().min(1),
  plainText: z.string().max(20000).default(''),
  tiptapJson: z.unknown().optional(),
  sanitizedHtml: z.string().max(50000).optional(),
  localRevision: z.number().int().min(0).max(1_000_000).default(0),
})

export async function GET(req: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const taskId = new URL(req.url).searchParams.get('taskId')
  if (!taskId) return NextResponse.json({ error: 'Missing taskId' }, { status: 400 })

  const draft = await prisma.writingDraft.findFirst({
    where: { taskId, userId: user.id },
  })

  return NextResponse.json({ draft })
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const parsed = SaveDraftSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request', details: parsed.error }, { status: 400 })
    }

    await ensureUserProfile(user)

    const task = await prisma.writingTask.findFirst({
      where: { id: parsed.data.taskId, status: 'PUBLISHED' },
      select: { id: true, version: true },
    })
    if (!task) return NextResponse.json({ error: 'Task not found' }, { status: 404 })

    const draft = await prisma.writingDraft.upsert({
      where: { userId_taskId: { userId: user.id, taskId: task.id } },
      create: {
        userId: user.id,
        taskId: task.id,
        taskVersion: task.version,
        tiptapJson: parsed.data.tiptapJson as object,
        plainText: parsed.data.plainText,
        sanitizedHtml: parsed.data.sanitizedHtml,
        wordCount: countWritingWords(parsed.data.plainText),
        localRevision: parsed.data.localRevision,
        serverRevision: 1,
        lastSavedAt: new Date(),
      },
      update: {
        taskVersion: task.version,
        tiptapJson: parsed.data.tiptapJson as object,
        plainText: parsed.data.plainText,
        sanitizedHtml: parsed.data.sanitizedHtml,
        wordCount: countWritingWords(parsed.data.plainText),
        localRevision: parsed.data.localRevision,
        serverRevision: { increment: 1 },
        lastSavedAt: new Date(),
      },
    })

    return NextResponse.json({ draft })
  } catch (error) {
    console.error('Writing draft save error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
