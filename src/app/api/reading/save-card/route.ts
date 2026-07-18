// src/app/api/reading/save-card/route.ts
// Save a word or phrase from the Reading Lab as a flashcard or phrasebook entry.

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createFlashcardForUser } from '@/lib/flashcards'
import { prisma } from '@/lib/prisma'

const RequestSchema = z.object({
  action: z.enum(['flashcard', 'phrasebook']),
  // Flashcard fields
  front: z.string().min(1).max(500).optional(),
  back: z.string().min(1).max(1000).optional(),
  clozeText: z.string().optional(),
  hint: z.string().optional(),
  cardType: z.enum(['VOCABULARY', 'VERB', 'PHRASE', 'CLOZE', 'COLLOCATION', 'GRAMMAR']).optional(),
  confirmed: z.boolean().default(false),
  // Source linking
  vocabularyWordId: z.string().optional(),
  vocabularySenseId: z.string().optional(),
  verbId: z.string().optional(),
  sourceId: z.string().optional(),
  // Phrasebook fields
  phrase: z.string().min(1).max(500).optional(),
  meaning: z.string().optional(),
  example: z.string().optional(),
  context: z.string().optional(),
  // Shared
  tags: z.array(z.string()).default([]),
  cefrLevel: z.enum(['A1', 'A2', 'B1', 'B2']).optional(),
  passageSlug: z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
    )
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const body = await req.json()
    const parsed = RequestSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request', details: parsed.error }, { status: 400 })
    }

    const data = parsed.data

    // ── Flashcard ────────────────────────────────────────────────────────────
    if (data.action === 'flashcard') {
      if (!data.front || !data.back) {
        return NextResponse.json({ error: 'front and back required for flashcard' }, { status: 400 })
      }
      if (!data.confirmed) {
        return NextResponse.json({ error: 'Preview confirmation required before saving flashcard' }, { status: 400 })
      }
      const cardType = data.cardType ?? 'VOCABULARY'
      const sourceType = data.clozeText ? 'READING_SELECTION' : 'READING_SELECTION'
      const tags = [...data.tags, 'reading', ...(data.cefrLevel ? [data.cefrLevel.toLowerCase()] : []), ...(data.passageSlug ? [data.passageSlug] : [])]

      const result = await createFlashcardForUser(user.id, {
        type: cardType as any,
        sourceType: sourceType as any,
        sourceId: data.sourceId,
        vocabularyWordId: data.vocabularyWordId,
        vocabularySenseId: data.vocabularySenseId,
        verbId: data.verbId,
        front: data.front,
        back: data.back,
        clozeText: data.clozeText,
        hint: data.hint,
        tags,
        context: data.passageSlug ? { passageSlug: data.passageSlug, level: data.cefrLevel } : undefined,
      })

      return NextResponse.json({
        saved: true,
        duplicate: result.duplicate,
        cardId: result.card.id,
      })
    }

    // ── Phrasebook ───────────────────────────────────────────────────────────
    if (data.action === 'phrasebook') {
      if (!data.phrase) {
        return NextResponse.json({ error: 'phrase required for phrasebook' }, { status: 400 })
      }
      const entry = await prisma.phrasebookEntry.create({
        data: {
          userId: user.id,
          phrase: data.phrase,
          meaning: data.meaning,
          example: data.example,
          context: data.context,
          tags: [...data.tags, 'reading', ...(data.cefrLevel ? [data.cefrLevel.toLowerCase()] : [])],
        },
      })
      return NextResponse.json({ saved: true, entryId: entry.id })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (error) {
    console.error('[reading/save-card] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
