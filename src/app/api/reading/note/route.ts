import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { validateSelectionOffsets } from '@/lib/reading/security'

const Schema = z.object({
  passageSlug: z.string(),
  selectedText: z.string(),
  noteText: z.string(),
  startIndex: z.number().int().min(0).optional(),
  endIndex: z.number().int().min(1).optional(),
})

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

    const passage = await prisma.readingPassage.findUnique({ where: { slug: parsed.data.passageSlug }, select: { id: true, content: true } })
    if (!passage) return NextResponse.json({ error: 'Passage not found' }, { status: 404 })

    const offsets = validateSelectionOffsets(passage.content, parsed.data.selectedText, {
      startIndex: parsed.data.startIndex,
      endIndex: parsed.data.endIndex,
    })
    if (!offsets.valid) {
      return NextResponse.json({ error: 'Selection offsets do not match the passage text.' }, { status: 400 })
    }

    const [note, annotation] = await prisma.$transaction(async (tx) => {
      const noteRecord = await tx.readingNote.create({
        data: {
          userId: user.id,
          passageId: passage.id,
          content: `[Phrase]: ${parsed.data.selectedText}\n\n[Note]: ${parsed.data.noteText}`,
        },
      })

      const annotationRecord = offsets.startIndex === null || offsets.endIndex === null
        ? null
        : await tx.passageAnnotation.create({
            data: {
              userId: user.id,
              passageId: passage.id,
              startIndex: offsets.startIndex,
              endIndex: offsets.endIndex,
              selectedText: parsed.data.selectedText,
              noteText: parsed.data.noteText,
            },
          })

      return [noteRecord, annotationRecord]
    })

    return NextResponse.json({ success: true, note, annotation })
  } catch (error) {
    console.error('[reading/note]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
