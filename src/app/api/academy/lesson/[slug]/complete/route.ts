import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { prisma } from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import { nextReviewDate, scoreGrammarAttempt } from '@/lib/grammar/scoring'

const resultSchema = z.record(
  z.string(),
  z.object({
    questionId: z.string(),
    userAnswer: z.string(),
  }).passthrough(),
)

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { slug } = await params
    const body = await req.json()
    const parsed = resultSchema.safeParse(body.results ?? {})

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid grammar results payload' }, { status: 400 })
    }

    const lesson = await prisma.grammarLesson.findUnique({
      where: { slug },
      include: {
        exercises: {
          include: {
            questions: {
              include: {
                options: true,
                acceptedAnswers: true,
                exercise: { select: { type: true, block: true, isGraded: true } },
              },
            },
          },
        },
      },
    })

    if (!lesson || lesson.contentStatus !== 'PUBLISHED') {
      return NextResponse.json({ error: 'Published lesson not found' }, { status: 404 })
    }

    const answers = Object.values(parsed.data).map((entry) => ({
      questionId: entry.questionId,
      userAnswer: entry.userAnswer,
    }))
    const questions = lesson.exercises.flatMap((exercise) => exercise.questions)
    const checkpointQuestionIds = new Set(
      questions.filter((question) => question.exercise.block === 'CHECKPOINT').map((question) => question.id),
    )
    const checkpointAnswers = answers.filter((answer) => checkpointQuestionIds.has(answer.questionId))
    const attemptScore = scoreGrammarAttempt(
      'CHECKPOINT',
      questions.filter((question) => checkpointQuestionIds.has(question.id)),
      checkpointAnswers,
    )
    const allFeedbackScore = scoreGrammarAttempt('PRACTICE', questions, answers)
    const mastered = attemptScore.passed
    const now = new Date()
    const reviewAt = nextReviewDate(attemptScore.percent, now)

    await prisma.$transaction(async (tx) => {
      const attempt = await tx.grammarAttempt.create({
        data: {
          userId: user.id,
          lessonId: lesson.id,
          contentVersion: lesson.contentVersion,
          phase: 'CHECKPOINT',
          score: attemptScore.score,
          maxScore: attemptScore.maxScore,
          completedAt: now,
        },
      })

      for (const feedback of allFeedbackScore.feedback) {
        await tx.grammarAnswerFeedback.create({
          data: {
            attemptId: attempt.id,
            questionId: feedback.questionId,
            userAnswer: feedback.userAnswer,
            isCorrect: feedback.isCorrect,
            isPartialCredit: feedback.isPartialCredit,
            errorCategory: feedback.errorCategory,
            correctedAnswer: feedback.correctedAnswer,
            ruleMatched: feedback.ruleMatched,
            confidenceScore: feedback.maxScore > 0 ? 1 : null,
          },
        })

        await tx.exerciseAttempt.create({
          data: {
            userId: user.id,
            lessonSlug: lesson.slug,
            userAnswer: feedback.userAnswer,
            correct: feedback.isCorrect,
          },
        })

        if (feedback.maxScore > 0 && !feedback.isCorrect) {
          await tx.mistakeBankEntry.create({
            data: {
              userId: user.id,
              skill: 'GRAMMAR',
              context: questions.find((question) => question.id === feedback.questionId)?.prompt ?? lesson.title,
              userAnswer: feedback.userAnswer,
              correctAnswer: feedback.correctedAnswer ?? '',
              explanation: feedback.explanation,
            },
          })
        }
      }

      await tx.masteryRecord.upsert({
        where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
        create: {
          userId: user.id,
          lessonId: lesson.id,
          state: mastered ? 'MASTERED' : attemptScore.percent > 0 ? 'PRACTISED' : 'LEARNING',
          checkpointScore: attemptScore.percent,
          productionDone: allFeedbackScore.productionDone,
          criticalErrorCount: attemptScore.criticalErrorCount,
          lastAttemptAt: now,
          nextReviewAt: reviewAt,
        },
        update: {
          state: mastered ? 'MASTERED' : attemptScore.percent > 0 ? 'PRACTISED' : 'NEEDS_REVIEW',
          checkpointScore: attemptScore.percent,
          productionDone: allFeedbackScore.productionDone,
          criticalErrorCount: attemptScore.criticalErrorCount,
          lastAttemptAt: now,
          nextReviewAt: reviewAt,
        },
      })

      await tx.lessonCompletion.upsert({
        where: { userId_lessonSlug: { userId: user.id, lessonSlug: lesson.slug } },
        create: {
          userId: user.id,
          lessonSlug: lesson.slug,
          contentVersion: lesson.contentVersion,
          score: attemptScore.percent,
          mastered,
        },
        update: {
          contentVersion: lesson.contentVersion,
          score: attemptScore.percent,
          mastered,
          completedAt: now,
        },
      })
    })

    return NextResponse.json({
      success: true,
      mastered,
      score: attemptScore.percent,
      maxScore: attemptScore.maxScore,
      nextReviewAt: reviewAt.toISOString(),
      feedback: allFeedbackScore.feedback,
    })
  } catch (error) {
    console.error('Error completing lesson:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
