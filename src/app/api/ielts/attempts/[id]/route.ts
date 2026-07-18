import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { autosavePersistedAttempt, getPersistedAttempt } from '@/lib/ielts/attempt-store'
import { getCurrentUser } from '@/lib/auth'

const AutosaveSchema = z.object({
  responses: z.array(z.object({
    questionId: z.string(),
    value: z.unknown(),
    timeSpentSeconds: z.number().int().min(0).optional(),
    flagged: z.boolean().optional(),
  })).optional(),
  flaggedQuestionIds: z.array(z.string()).optional(),
  networkEvent: z.object({
    type: z.string().min(1),
    detail: z.string().optional(),
  }).optional(),
  clientState: z.unknown().optional(),
})

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const attempt = await getPersistedAttempt(id, user.id)
  if (!attempt) return NextResponse.json({ error: 'Attempt not found' }, { status: 404 })
  return NextResponse.json({ attempt })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const parsed = AutosaveSchema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request', details: parsed.error }, { status: 400 })
  const body = parsed.data
  const attempt = await autosavePersistedAttempt(id, user.id, {
    responses: body.responses,
    flaggedQuestionIds: body.flaggedQuestionIds,
    networkEvent: body.networkEvent,
    clientState: body.clientState,
  })
  if (!attempt) return NextResponse.json({ error: 'Attempt not found' }, { status: 404 })
  return NextResponse.json({ attempt, autosavedAt: attempt.lastAutosavedAt })
}
