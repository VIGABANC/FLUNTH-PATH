import { ContentStatus, type PlacementAttempt } from '@prisma/client'

import prisma from '@/lib/prisma'

import {
  PLACEMENT_ASSESSMENT_VERSION,
  PLACEMENT_TEST_SLUG,
  PLACEMENT_VERSION,
  placementItems,
} from './content'
import { safePlacementQuestion, scorePlacement, type PlacementResponseForScoring } from './scoring'

export type SafePlacementQuestion = ReturnType<typeof safePlacementQuestion>

export async function ensurePlacementVersion() {
  const test = await prisma.placementTest.upsert({
    where: { slug: PLACEMENT_TEST_SLUG },
    update: {
      title: 'FluentPath Placement Diagnostic',
      status: ContentStatus.PUBLISHED,
      description: 'Original versioned CEFR diagnostic for grammar, vocabulary, and reading.',
    },
    create: {
      slug: PLACEMENT_TEST_SLUG,
      title: 'FluentPath Placement Diagnostic',
      status: ContentStatus.PUBLISHED,
      description: 'Original versioned CEFR diagnostic for grammar, vocabulary, and reading.',
    },
  })

  const version = await prisma.placementTestVersion.upsert({
    where: {
      testId_version: {
        testId: test.id,
        version: PLACEMENT_VERSION,
      },
    },
    update: {
      status: ContentStatus.PUBLISHED,
      assessmentVersion: PLACEMENT_ASSESSMENT_VERSION,
      contentSnapshot: placementItems,
      publishedAt: new Date('2026-01-01T00:00:00.000Z'),
    },
    create: {
      testId: test.id,
      version: PLACEMENT_VERSION,
      status: ContentStatus.PUBLISHED,
      assessmentVersion: PLACEMENT_ASSESSMENT_VERSION,
      contentSnapshot: placementItems,
      publishedAt: new Date('2026-01-01T00:00:00.000Z'),
    },
  })

  await Promise.all(
    placementItems.map((item) =>
      prisma.placementQuestion.upsert({
        where: { id: item.id },
        update: {
          versionId: version.id,
          skill: item.skill,
          cefrLevel: item.cefrLevel,
          itemType: item.itemType,
          difficulty: item.difficulty,
          conceptTags: item.conceptTags,
          reviewStatus: 'reviewed',
          question: item.question,
          options: item.options,
          correctAnswer: item.correctAnswer,
          acceptableAnswers: item.acceptableAnswers,
          sourceMetadata: {
            origin: 'FluentPath original diagnostic content',
            license: 'private-original',
            version: PLACEMENT_ASSESSMENT_VERSION,
          },
          explanation: item.explanation,
          orderIndex: item.orderIndex,
        },
        create: {
          id: item.id,
          versionId: version.id,
          skill: item.skill,
          cefrLevel: item.cefrLevel,
          itemType: item.itemType,
          difficulty: item.difficulty,
          conceptTags: item.conceptTags,
          reviewStatus: 'reviewed',
          question: item.question,
          options: item.options,
          correctAnswer: item.correctAnswer,
          acceptableAnswers: item.acceptableAnswers,
          sourceMetadata: {
            origin: 'FluentPath original diagnostic content',
            license: 'private-original',
            version: PLACEMENT_ASSESSMENT_VERSION,
          },
          explanation: item.explanation,
          orderIndex: item.orderIndex,
        },
      }),
    ),
  )

  return version
}

export async function getOrCreatePlacementAttempt(userId: string): Promise<PlacementAttempt> {
  const version = await ensurePlacementVersion()
  const attempt = await prisma.placementAttempt.findFirst({
    where: {
      userId,
      status: 'in_progress',
      versionId: version.id,
    },
    orderBy: { createdAt: 'desc' },
  })

  if (attempt) return attempt

  return prisma.placementAttempt.create({
    data: {
      userId,
      versionId: version.id,
      status: 'in_progress',
      currentSkill: 'GRAMMAR',
    },
  })
}

export async function getPlacementView(userId: string) {
  const attempt = await getOrCreatePlacementAttempt(userId)
  const questions = await prisma.placementQuestion.findMany({
    where: { versionId: attempt.versionId },
    orderBy: { orderIndex: 'asc' },
  })
  const responses = await prisma.placementResponse.findMany({
    where: { attemptId: attempt.id },
    orderBy: { createdAt: 'asc' },
  })

  return {
    attempt,
    questions: questions.map((question) =>
      safePlacementQuestion({
        id: question.id,
        skill: question.skill as 'GRAMMAR' | 'VOCABULARY' | 'READING',
        cefrLevel: question.cefrLevel,
        itemType: 'multiple_choice',
        difficulty: question.difficulty,
        conceptTags: question.conceptTags,
        question: question.question,
        options: question.options as string[],
        correctAnswer: question.correctAnswer,
        acceptableAnswers: question.acceptableAnswers,
        explanation: question.explanation ?? '',
        orderIndex: question.orderIndex,
      }),
    ),
    answeredQuestionIds: responses.map((response) => response.questionId),
  }
}

export async function scorePlacementAttempt(attemptId: string, userId: string) {
  const attempt = await prisma.placementAttempt.findFirst({
    where: { id: attemptId, userId },
  })

  if (!attempt) throw new Error('Placement attempt not found')

  const responses = await prisma.placementResponse.findMany({
    where: { attemptId: attempt.id },
    include: { question: true },
    orderBy: { createdAt: 'asc' },
  })

  const score = scorePlacement(
    responses.map(
      (response): PlacementResponseForScoring => ({
        questionId: response.questionId,
        userAnswer: response.userAnswer,
        isCorrect: response.isCorrect,
        question: {
          skill: response.question.skill,
          cefrLevel: response.question.cefrLevel,
          conceptTags: response.question.conceptTags,
        },
      }),
    ),
  )

  return { attempt, responses, score }
}
