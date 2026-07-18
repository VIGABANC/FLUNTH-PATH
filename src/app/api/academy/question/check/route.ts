import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { scoreGrammarQuestion } from '@/lib/grammar/scoring'

const checkSchema = z.object({
  questionId: z.string(),
  userAnswer: z.string().trim().min(1).max(1000),
})

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const parsed = checkSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid answer payload' }, { status: 400 })
  }

  const question = await prisma.question.findUnique({
    where: { id: parsed.data.questionId },
    include: {
      options: { select: { text: true, isCorrect: true } },
      acceptedAnswers: { select: { answerText: true, caseSensitive: true } },
      exercise: {
        select: {
          type: true,
          block: true,
          isGraded: true,
          lesson: { select: { contentStatus: true } },
        },
      },
    },
  })

  if (!question || question.exercise.lesson.contentStatus !== 'PUBLISHED') {
    return NextResponse.json({ error: 'Question not found' }, { status: 404 })
  }

  const result = scoreGrammarQuestion(question, parsed.data.userAnswer)

  return NextResponse.json({
    questionId: result.questionId,
    userAnswer: result.userAnswer,
    isCorrect: result.isCorrect,
    isPartialCredit: result.isPartialCredit,
    correctedAnswer: result.correctedAnswer,
    explanation: result.explanation,
  })
}
