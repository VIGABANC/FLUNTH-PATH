import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { calculateListeningAttemptScore, scoreListeningQuestion } from '@/lib/listening/scoring'

const StartSchema = z.object({
  action: z.literal('start'),
  activitySlug: z.string(),
})

const AnswerSchema = z.object({
  action: z.literal('answer'),
  attemptId: z.string(),
  questionId: z.string(),
  userAnswer: z.unknown(),
})

const FinishSchema = z.object({
  action: z.literal('finish'),
  attemptId: z.string(),
  activeSeconds: z.number().int().min(0).max(86400),
})

const RequestSchema = z.discriminatedUnion('action', [StartSchema, AnswerSchema, FinishSchema])

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const parsed = RequestSchema.safeParse(await req.json())
    if (!parsed.success) return NextResponse.json({ error: 'Invalid request', details: parsed.error }, { status: 400 })
    const data = parsed.data

    if (data.action === 'start') {
      const activity = await prisma.listeningActivity.findUnique({
        where: { slug: data.activitySlug, status: 'PUBLISHED' },
        include: { versions: { where: { status: 'PUBLISHED' }, orderBy: { version: 'desc' }, take: 1 } },
      })
      const version = activity?.versions[0]
      if (!activity || !version) return NextResponse.json({ error: 'Activity not found' }, { status: 404 })

      const existing = await prisma.listeningAttempt.findFirst({
        where: { userId: user.id, activityId: activity.id, versionId: version.id, completedAt: null },
        orderBy: { startedAt: 'desc' },
      })
      if (existing) return NextResponse.json({ attempt: existing })

      const attempt = await prisma.listeningAttempt.create({
        data: {
          userId: user.id,
          activityId: activity.id,
          versionId: version.id,
          isIeltsPractice: activity.isIeltsStyle,
        },
      })
      return NextResponse.json({ attempt })
    }

    if (data.action === 'answer') {
      const attempt = await prisma.listeningAttempt.findFirst({
        where: { id: data.attemptId, userId: user.id, completedAt: null },
      })
      if (!attempt) return NextResponse.json({ error: 'Attempt not found' }, { status: 404 })

      const question = await prisma.listeningQuestion.findFirst({
        where: { id: data.questionId, versionId: attempt.versionId },
      })
      if (!question) return NextResponse.json({ error: 'Question not found' }, { status: 404 })

      const result = scoreListeningQuestion({
        id: question.id,
        points: question.points,
        answerKey: question.answerKey,
        wordLimit: question.wordLimit,
        explanation: question.explanation,
      }, data.userAnswer)

      const response = await prisma.listeningResponse.upsert({
        where: { attemptId_questionId: { attemptId: attempt.id, questionId: question.id } },
        create: {
          attemptId: attempt.id,
          questionId: question.id,
          userAnswer: data.userAnswer as any,
          isCorrect: result.isCorrect,
          earnedPoints: result.earnedPoints,
          feedback: result.feedback,
          evidence: result.evidence as any,
        },
        update: {
          userAnswer: data.userAnswer as any,
          isCorrect: result.isCorrect,
          earnedPoints: result.earnedPoints,
          feedback: result.feedback,
          evidence: result.evidence as any,
        },
      })

      return NextResponse.json({ response, ...result })
    }

    const attempt = await prisma.listeningAttempt.findFirst({
      where: { id: data.attemptId, userId: user.id },
      include: { responses: true, version: { include: { questions: true } } },
    })
    if (!attempt) return NextResponse.json({ error: 'Attempt not found' }, { status: 404 })

    const responseByQuestion = new Map(attempt.responses.map(response => [response.questionId, response]))
    const score = calculateListeningAttemptScore(
      attempt.version.questions.map(question => ({
        earnedPoints: responseByQuestion.get(question.id)?.earnedPoints ?? 0,
        points: question.points,
      }))
    )

    const updated = await prisma.listeningAttempt.update({
      where: { id: attempt.id },
      data: {
        score: score.percentage,
        maxScore: 100,
        completedAt: new Date(),
        activeTimeSeconds: data.activeSeconds,
      },
    })

    return NextResponse.json({ attempt: updated, score })
  } catch (error) {
    console.error('[listening/attempt]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
