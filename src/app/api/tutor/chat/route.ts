import { NextResponse } from 'next/server'
import { ZodError } from 'zod'

import { getCurrentUser } from '@/lib/auth'
import { buildAnalyticsDashboard } from '@/lib/analytics/dashboard'
import { listLearningEvents } from '@/lib/analytics/events'
import { buildControlledTutorContext, generateTutorReply, TutorRequestSchema } from '@/lib/analytics/tutor'
import { upsertTutorTurn } from '@/lib/analytics/tutor-store'
import { prisma } from '@/lib/prisma'
import { RateLimitError } from '@/lib/security/rate-limit'

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser().catch(() => null)
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
    const userId = user.id
    const parsed = TutorRequestSchema.parse(await req.json())

    const dashboard = buildAnalyticsDashboard(userId, listLearningEvents(userId))
    const context = buildControlledTutorContext({
      userId,
      cefrLevel: 'B1',
      goal: 'Build confident English and IELTS readiness',
      explanationPref: 'ENGLISH_FIRST',
      languagePref: 'NONE',
      selectedLesson: dashboard.weakSpots[0]?.relatedLessons[0]
        ? {
            id: dashboard.weakSpots[0].relatedLessons[0].id,
            title: dashboard.weakSpots[0].relatedLessons[0].title,
            slug: dashboard.weakSpots[0].relatedLessons[0].href.replace('/academy/lesson/', ''),
          }
        : undefined,
      approvedWeakSpots: dashboard.weakSpots,
      recentMistakeSummaries: dashboard.commonMistakes.map(mistake => ({
        skill: 'mixed',
        summary: mistake.label,
        count: mistake.count,
      })),
    })

    const reply = await generateTutorReply({
      userId,
      mode: parsed.mode,
      message: parsed.message,
      context,
      lockedTest: parsed.lockedTest,
    })
    const thread = upsertTutorTurn({
      userId,
      threadId: parsed.threadId,
      mode: parsed.mode,
      message: parsed.message,
      reply,
    })

    await persistTutorTurn({ userId, threadId: thread.id, request: parsed, reply }).catch(() => undefined)

    return NextResponse.json({
      threadId: thread.id,
      reply,
      controlledContext: {
        cefrLevel: context.cefrLevel,
        goal: context.goal,
        weakSpotCount: context.approvedWeakSpots.length,
        recentMistakeSummaryCount: context.recentMistakeSummaries.length,
      },
      privacyNotice: 'The Tutor received controlled learning context only. It did not receive unrelated personal data, private recordings or locked-test answer keys.',
      unofficialNotice: 'FluentPath is independent. Tutor explanations and IELTS references are unofficial practice guidance.',
    })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid tutor request', details: error.flatten() }, { status: 400 })
    }
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: error.message },
        { status: 429, headers: { 'Retry-After': String(error.retryAfterSeconds) } },
      )
    }
    return NextResponse.json({ error: 'Tutor request failed' }, { status: 500 })
  }
}

async function persistTutorTurn(options: {
  userId: string
  threadId: string
  request: ReturnType<typeof TutorRequestSchema.parse>
  reply: Awaited<ReturnType<typeof generateTutorReply>>
}) {
  const client = prisma as unknown as {
    tutorThread?: {
      upsert: (args: {
        where: { id: string }
        update: { updatedAt: Date }
        create: { id: string; userId: string; title: string; privacyMode: string }
      }) => Promise<unknown>
    }
    tutorMessage?: {
      createMany: (args: {
        data: Array<{
          threadId: string
          userId: string
          role: string
          content: string
          mode: string
          structuredJson?: unknown
          promptVersion?: string
          tokenEstimate?: number
          costEstimate?: number
        }>
      }) => Promise<unknown>
    }
    tutorContextSummary?: {
      create: (args: {
        data: {
          threadId: string
          userId: string
          summaryJson: unknown
          messageCount: number
        }
      }) => Promise<unknown>
    }
    tutorAction?: {
      createMany: (args: {
        data: Array<{
          threadId: string
          userId: string
          actionType: string
          targetId?: string
          label: string
          payload: unknown
        }>
      }) => Promise<unknown>
    }
    aiUsageLog?: {
      create: (args: {
        data: { userId: string; feature: string; tokensIn: number; tokensOut: number; cost: number }
      }) => Promise<unknown>
    }
  }
  if (!client.tutorThread) return
  await client.tutorThread.upsert({
    where: { id: options.threadId },
    update: { updatedAt: new Date() },
    create: {
      id: options.threadId,
      userId: options.userId,
      title: options.request.message.slice(0, 80),
      privacyMode: 'minimal_context',
    },
  })
  if (client.tutorMessage) {
    await client.tutorMessage.createMany({
      data: [
        {
          threadId: options.threadId,
          userId: options.userId,
          role: 'user',
          content: options.request.message,
          mode: options.request.mode,
          tokenEstimate: 0,
          costEstimate: 0,
        },
        {
          threadId: options.threadId,
          userId: options.userId,
          role: 'assistant',
          content: options.reply.answerMarkdown,
          mode: options.request.mode,
          structuredJson: {
            actions: options.reply.actions,
            sources: options.reply.sources,
            provider: options.reply.provider,
          },
          promptVersion: options.reply.promptVersion,
          tokenEstimate: options.reply.tokenEstimate,
          costEstimate: options.reply.costEstimate,
        },
      ],
    })
  }
  if (client.tutorContextSummary) {
    await client.tutorContextSummary.create({
      data: {
        threadId: options.threadId,
        userId: options.userId,
        summaryJson: {
          mode: options.request.mode,
          promptVersion: options.reply.promptVersion,
          actionCount: options.reply.actions.length,
          sourceCount: options.reply.sources.length,
        },
        messageCount: 2,
      },
    })
  }
  if (client.tutorAction && options.reply.actions.length) {
    await client.tutorAction.createMany({
      data: options.reply.actions.map(action => ({
        threadId: options.threadId,
        userId: options.userId,
        actionType: action.type,
        targetId: action.targetId,
        label: action.label,
        payload: { promptVersion: options.reply.promptVersion },
      })),
    })
  }
  if (client.aiUsageLog) {
    await client.aiUsageLog.create({
      data: {
        userId: options.userId,
        feature: 'ai_tutor',
        tokensIn: Math.ceil(options.request.message.length / 4),
        tokensOut: options.reply.tokenEstimate,
        cost: options.reply.costEstimate,
      },
    })
  }
}
