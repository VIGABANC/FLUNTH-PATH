import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { generateGrammarTutorReply } from '@/lib/grammar/ai'
import { assertRateLimit, RateLimitError } from '@/lib/security/rate-limit'

const tutorRequestSchema = z.object({
  lessonTitle: z.string().min(1).max(160),
  cefrLevel: z.string().min(2).max(2),
  activityType: z.string().optional(),
  isGradedCheckpoint: z.boolean().default(false),
  userLanguage: z.string().optional(),
  question: z.string().min(1).max(1000),
  history: z.array(z.object({ role: z.string(), content: z.string() })).max(8).optional(),
})

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const parsed = tutorRequestSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request', details: parsed.error.flatten() }, { status: 400 })
    }

    await assertRateLimit({
      key: user.id,
      bucket: 'academy_tutor',
      limit: 8,
      windowMs: 60_000,
      durable: { userId: user.id, feature: 'rate:academy_tutor' },
    })

    const promptVersion = await prisma.aiPromptVersion.findUnique({ where: { purpose: 'TUTOR_RESPONSE' } })
    const reply = await generateGrammarTutorReply({
      lessonTitle: parsed.data.lessonTitle,
      cefrLevel: parsed.data.cefrLevel,
      isGradedCheckpoint: parsed.data.isGradedCheckpoint,
      question: parsed.data.question,
      promptVersion: promptVersion?.version ?? 1,
    })

    return NextResponse.json({
      response: reply.response,
      blockedAnswerReveal: reply.blockedAnswerReveal,
      promptVersion: reply.promptVersion,
      providerStatus: reply.providerStatus,
      privacy: 'Tutor context is limited to the current lesson, level, checkpoint mode and your question.',
    })
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: error.message },
        { status: 429, headers: { 'Retry-After': String(error.retryAfterSeconds) } },
      )
    }
    console.error('Error in AI Tutor:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
