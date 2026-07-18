// src/app/api/reading/passages/[slug]/route.ts
// Returns a single published passage with its questions and options.

import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
    )
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const passage = await prisma.readingPassage.findUnique({
      where: { slug, status: 'PUBLISHED' },
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
          include: {
            options: { orderBy: { orderIndex: 'asc' } },
          },
        },
        bookmarks: { where: { userId: user.id }, select: { id: true } },
        attempts: {
          where: { userId: user.id },
          orderBy: { startedAt: 'desc' },
          take: 1,
          include: {
            responses: {
              select: {
                questionId: true,
                userAnswer: true,
                isCorrect: true,
                feedback: true,
              },
            },
          },
        },
      },
    })

    if (!passage) return NextResponse.json({ error: 'Passage not found' }, { status: 404 })

    // Strip distractor rationale from question options (don't expose to client until answered)
    const safeQuestions = passage.questions.map(q => ({
      ...q,
      options: q.options.map(o => ({
        id: o.id,
        text: o.text,
        orderIndex: o.orderIndex,
        // isCorrect and distractorRationale are server-side only until after attempt
      })),
    }))

    return NextResponse.json({
      passage: {
        ...passage,
        questions: safeQuestions,
        isBookmarked: passage.bookmarks.length > 0,
        lastAttempt: passage.attempts[0] ?? null,
        bookmarks: undefined,
        attempts: undefined,
      },
    })
  } catch (error) {
    console.error('[reading/passages/[slug]]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
