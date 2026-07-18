// src/app/api/reading/bookmark/route.ts
// Toggle a bookmark for a passage.

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

const Schema = z.object({ passageSlug: z.string() })

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
    )
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const body = await req.json()
    const parsed = Schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })

    const passage = await prisma.readingPassage.findUnique({ where: { slug: parsed.data.passageSlug }, select: { id: true } })
    if (!passage) return NextResponse.json({ error: 'Passage not found' }, { status: 404 })

    const existing = await prisma.userPassageBookmark.findUnique({
      where: { userId_passageId: { userId: user.id, passageId: passage.id } },
    })

    if (existing) {
      await prisma.userPassageBookmark.delete({ where: { userId_passageId: { userId: user.id, passageId: passage.id } } })
      return NextResponse.json({ bookmarked: false })
    } else {
      await prisma.userPassageBookmark.create({ data: { userId: user.id, passageId: passage.id } })
      return NextResponse.json({ bookmarked: true })
    }
  } catch (error) {
    console.error('[reading/bookmark]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
