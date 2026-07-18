import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { calculateReadingPercent, scoreReadingAnswer } from '@/lib/reading/scoring'

const StartSchema = z.object({
  action: z.literal('start'),
  passageSlug: z.string(),
  isIeltsMock: z.boolean().default(false),
})

const AnswerSchema = z.object({
  action: z.literal('answer'),
  attemptId: z.string(),
  questionId: z.string(),
  selectedOptionId: z.string().optional(),
  textAnswer: z.string().optional(),
})

const FinishSchema = z.object({
  action: z.literal('finish'),
  attemptId: z.string(),
  activeSeconds: z.number().int().min(0).max(86400),
})

const PingSchema = z.object({
  action: z.literal('ping'),
  attemptId: z.string(),
  deltaSeconds: z.number().int().min(1).max(60),
})

const RequestSchema = z.discriminatedUnion('action', [StartSchema, AnswerSchema, FinishSchema, PingSchema])

async function getUser() {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } },
  )
  return supabase.auth.getUser()
}

export async function GET(req: NextRequest) {
  try {
    const { data: { user } } = await getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const passageSlug = searchParams.get('passageSlug')
    if (!passageSlug) return NextResponse.json({ error: 'passageSlug required' }, { status: 400 })

    const passage = await prisma.readingPassage.findUnique({ where: { slug: passageSlug }, select: { id: true } })
    if (!passage) return NextResponse.json({ error: 'Passage not found' }, { status: 404 })

    const attempt = await prisma.readingAttempt.findFirst({
      where: { userId: user.id, passageId: passage.id },
      include: {
        responses: {
          include: { question: { include: { options: true } } },
        },
      },
      orderBy: { startedAt: 'desc' },
    })

    return NextResponse.json({ attempt })
  } catch (error) {
    console.error('[reading/attempt GET]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { data: { user } } = await getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const body = await req.json()
    const parsed = RequestSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: 'Invalid request', details: parsed.error }, { status: 400 })
    const data = parsed.data

    if (data.action === 'start') {
      const passage = await prisma.readingPassage.findUnique({
        where: { slug: data.passageSlug },
        select: { id: true, isIeltsStyle: true },
      })
      if (!passage) return NextResponse.json({ error: 'Passage not found' }, { status: 404 })

      const existing = await prisma.readingAttempt.findFirst({
        where: { userId: user.id, passageId: passage.id, completedAt: null },
        orderBy: { startedAt: 'desc' },
      })
      if (existing) return NextResponse.json({ attempt: existing })

      const attempt = await prisma.readingAttempt.create({
        data: {
          userId: user.id,
          passageId: passage.id,
          isIeltsMock: data.isIeltsMock || passage.isIeltsStyle,
        },
      })
      return NextResponse.json({ attempt })
    }

    if (data.action === 'answer') {
      const attempt = await prisma.readingAttempt.findFirst({
        where: { id: data.attemptId, userId: user.id },
        select: { id: true, passageId: true, completedAt: true },
      })
      if (!attempt) return NextResponse.json({ error: 'Attempt not found' }, { status: 404 })
      if (attempt.completedAt) return NextResponse.json({ error: 'Attempt already completed' }, { status: 409 })

      const question = await prisma.readingQuestion.findUnique({
        where: { id: data.questionId },
        include: { options: true },
      })
      if (!question) return NextResponse.json({ error: 'Question not found' }, { status: 404 })
      if (question.passageId !== attempt.passageId) {
        return NextResponse.json({ error: 'Question does not belong to this attempt.' }, { status: 400 })
      }

      const { isCorrect, feedback } = scoreReadingAnswer(question, data)
      const response = await prisma.readingResponse.upsert({
        where: { attemptId_questionId: { attemptId: data.attemptId, questionId: data.questionId } },
        create: {
          attemptId: data.attemptId,
          questionId: data.questionId,
          userAnswer: data.selectedOptionId ?? data.textAnswer ?? '',
          isCorrect,
          feedback,
        },
        update: {
          userAnswer: data.selectedOptionId ?? data.textAnswer ?? '',
          isCorrect,
          feedback,
        },
      })

      return NextResponse.json({ response, isCorrect, feedback, explanation: question.explanation })
    }

    if (data.action === 'finish') {
      const attempt = await prisma.readingAttempt.findFirst({
        where: { id: data.attemptId, userId: user.id },
        include: { responses: true },
      })
      if (!attempt) return NextResponse.json({ error: 'Attempt not found' }, { status: 404 })

      const questionCount = await prisma.readingQuestion.count({ where: { passageId: attempt.passageId } })
      const correct = attempt.responses.filter((response) => response.isCorrect).length
      const score = calculateReadingPercent(correct, questionCount)

      const updated = await prisma.readingAttempt.update({
        where: { id: data.attemptId },
        data: {
          completedAt: new Date(),
          score,
          maxScore: questionCount > 0 ? 100 : null,
          activeTime: data.activeSeconds,
        },
      })
      return NextResponse.json({ attempt: updated, score, correct, total: questionCount })
    }

    if (data.action === 'ping') {
      await prisma.readingAttempt.updateMany({
        where: { id: data.attemptId, userId: user.id, completedAt: null },
        data: { activeTime: { increment: data.deltaSeconds } },
      })
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (error) {
    console.error('[reading/attempt POST]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
