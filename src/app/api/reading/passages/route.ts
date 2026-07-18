// src/app/api/reading/passages/route.ts
// Returns published reading passages with user-specific bookmarks and attempt status.

import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
    )
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const level = searchParams.get('level')
    const genre = searchParams.get('genre')
    const topic = searchParams.get('topic')
    const ielts = searchParams.get('ielts')

    const where: Record<string, unknown> = { status: 'PUBLISHED' }
    if (level && ['A1', 'A2', 'B1', 'B2'].includes(level)) where.cefrLevel = level
    if (genre) where.genre = { contains: genre, mode: 'insensitive' }
    if (topic) where.topic = { contains: topic, mode: 'insensitive' }
    if (ielts === 'true') where.isIeltsStyle = true

    const passages = await prisma.readingPassage.findMany({
      where,
      select: {
        id: true,
        slug: true,
        title: true,
        cefrLevel: true,
        genre: true,
        topic: true,
        wordCount: true,
        estimatedMinutes: true,
        isIeltsStyle: true,
        learningObjectives: true,
        orderIndex: true,
        bookmarks: { where: { userId: user.id }, select: { id: true } },
        attempts: {
          where: { userId: user.id },
          select: { score: true, completedAt: true },
          orderBy: { startedAt: 'desc' },
          take: 1,
        },
        _count: { select: { questions: true } },
      },
      orderBy: [{ cefrLevel: 'asc' }, { orderIndex: 'asc' }],
    })

    const enriched = passages.map(p => ({
      ...p,
      isBookmarked: p.bookmarks.length > 0,
      lastAttempt: p.attempts[0] ?? null,
      questionCount: p._count.questions,
      bookmarks: undefined,
      attempts: undefined,
      _count: undefined,
    }))

    return NextResponse.json({ passages: enriched })
  } catch (error) {
    console.error('[reading/passages]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
