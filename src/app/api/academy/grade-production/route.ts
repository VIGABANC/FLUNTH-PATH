import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { generateGrammarFeedback } from '@/lib/grammar/ai'

const requestSchema = z.object({
  questionId: z.string(),
  lessonSlug: z.string(),
  cefrLevel: z.string(),
  prompt: z.string(),
  answer: z.string().trim().min(1).max(1200),
})

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const parsed = requestSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request', details: parsed.error.flatten() }, { status: 400 })
    }

    const lesson = await prisma.grammarLesson.findUnique({
      where: { slug: parsed.data.lessonSlug },
      select: { title: true, contentStatus: true },
    })
    const question = await prisma.question.findUnique({
      where: { id: parsed.data.questionId },
      include: { exercise: { select: { type: true, lesson: { select: { slug: true } } } } },
    })
    const promptVersion = await prisma.aiPromptVersion.findUnique({ where: { purpose: 'GRAMMAR_FEEDBACK' } })

    if (!lesson || lesson.contentStatus !== 'PUBLISHED' || !question || question.exercise.lesson.slug !== parsed.data.lessonSlug) {
      return NextResponse.json({ error: 'Question not found for this lesson' }, { status: 404 })
    }
    if (question.exercise.type !== 'FREE_PRODUCTION') {
      return NextResponse.json({ error: 'AI feedback is allowed only for open production questions' }, { status: 400 })
    }

    const feedback = await generateGrammarFeedback({
      promptVersion: promptVersion?.version ?? 1,
      lessonTitle: lesson.title,
      cefrLevel: parsed.data.cefrLevel,
      exercisePrompt: parsed.data.prompt,
      learnerAnswer: parsed.data.answer,
    })

    return NextResponse.json({
      feedback,
      promptVersion: `GRAMMAR_FEEDBACK@${promptVersion?.version ?? 1}`,
      privacy: 'Only the current lesson prompt and your submitted answer were sent for feedback.',
    })
  } catch (error) {
    console.error('Error grading production:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
