'use server'

import { revalidatePath } from 'next/cache'

import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { generateDailyPlan } from '@/lib/daily-plan-generator'
import { isPlacementAnswerCorrect } from '@/lib/placement/scoring'
import { scorePlacementAttempt } from '@/lib/placement/server'

async function requireUserId() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error('Unauthorized')
  return user.id
}

export async function submitAnswer(attemptId: string, questionId: string, userAnswer: string) {
  const userId = await requireUserId()
  const cleanAnswer = userAnswer.trim()

  if (!cleanAnswer) throw new Error('Choose an answer before continuing.')

  const attempt = await prisma.placementAttempt.findFirst({
    where: { id: attemptId, userId, status: 'in_progress' },
  })

  if (!attempt) throw new Error('Placement attempt not found.')

  const question = await prisma.placementQuestion.findFirst({
    where: {
      id: questionId,
      versionId: attempt.versionId,
    },
  })

  if (!question) throw new Error('Question does not belong to this placement version.')

  const existing = await prisma.placementResponse.findUnique({
    where: {
      attemptId_questionId: {
        attemptId,
        questionId,
      },
    },
  })

  if (existing) {
    return { success: true, alreadyAnswered: true }
  }

  const isCorrect = isPlacementAnswerCorrect(cleanAnswer, question.correctAnswer, question.acceptableAnswers)
  const nextIndex = Math.max(attempt.currentIndex, question.orderIndex)

  await prisma.$transaction([
    prisma.placementResponse.create({
      data: {
        attemptId,
        questionId,
        userAnswer: cleanAnswer,
        isCorrect,
      },
    }),
    prisma.placementAttempt.update({
      where: { id: attempt.id },
      data: {
        currentIndex: nextIndex,
        currentSkill: question.skill,
      },
    }),
  ])

  revalidatePath('/placement')
  return { success: true, alreadyAnswered: false }
}

export async function finishPlacement(attemptId: string) {
  const userId = await requireUserId()
  const attempt = await prisma.placementAttempt.findFirst({
    where: { id: attemptId, userId },
  })

  if (!attempt) throw new Error('Placement attempt not found.')
  if (attempt.status === 'completed') return { success: true }

  const totalQuestions = await prisma.placementQuestion.count({
    where: { versionId: attempt.versionId },
  })
  const totalResponses = await prisma.placementResponse.count({
    where: { attemptId },
  })

  if (totalQuestions === 0) throw new Error('Placement version has no published questions.')
  if (totalResponses < totalQuestions) {
    throw new Error(`Complete all ${totalQuestions} placement questions before submitting.`)
  }

  const { responses, score } = await scorePlacementAttempt(attemptId, userId)
  const answerSnapshot = responses.map((response) => ({
    questionId: response.questionId,
    skill: response.question.skill,
    cefrLevel: response.question.cefrLevel,
    answer: response.userAnswer,
    correct: response.isCorrect,
  }))

  const profile = await prisma.$transaction(async (tx) => {
    await tx.placementTestResult.create({
      data: {
        userId,
        answers: answerSnapshot,
        grammarScore: score.grammarScore,
        vocabScore: score.vocabScore,
        readingScore: score.readingScore,
        overallCefr: score.overallCefr,
        confidence: score.confidence,
        evidenceCount: score.evidenceCount,
        skillEstimates: score.skillEstimates,
        weakConcepts: score.weakConcepts,
        recommendedStart: score.recommendedStart,
      },
    })

    await tx.cefrSkillProfile.upsert({
      where: { userId },
      create: {
        userId,
        grammarLevel: score.skillEstimates.find((estimate) => estimate.skill === 'grammar')?.level,
        vocabularyLevel: score.skillEstimates.find((estimate) => estimate.skill === 'vocabulary')?.level,
        readingLevel: score.skillEstimates.find((estimate) => estimate.skill === 'reading')?.level,
        listeningLevel: null,
        writingLevel: null,
        speakingLevel: null,
        confidence: score.confidence,
        evidenceCount: score.evidenceCount,
        strengths: score.strengths,
        gaps: score.gaps,
      },
      update: {
        grammarLevel: score.skillEstimates.find((estimate) => estimate.skill === 'grammar')?.level,
        vocabularyLevel: score.skillEstimates.find((estimate) => estimate.skill === 'vocabulary')?.level,
        readingLevel: score.skillEstimates.find((estimate) => estimate.skill === 'reading')?.level,
        listeningLevel: null,
        writingLevel: null,
        speakingLevel: null,
        confidence: score.confidence,
        evidenceCount: score.evidenceCount,
        strengths: score.strengths,
        gaps: score.gaps,
      },
    })

    const updatedProfile = await tx.userProfile.update({
      where: { id: userId },
      data: {
        placementDone: true,
        cefrLevel: score.recommendedStart,
        targetCefrLevel: 'B2',
      },
    })

    await tx.placementAttempt.update({
      where: { id: attemptId },
      data: {
        status: 'completed',
        submittedAt: new Date(),
        resultJson: score,
      },
    })

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    await tx.dailyPlan.deleteMany({
      where: {
        userId,
        date: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
      },
    })

    return updatedProfile
  })

  const skillProfile = await prisma.cefrSkillProfile.findUnique({ where: { userId } })
  await generateDailyPlan(profile, skillProfile)

  revalidatePath('/dashboard')
  revalidatePath('/placement/result')
  return { success: true }
}
