import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { getLockedReadingAssistanceReason, validateSelectionOffsets } from '@/lib/reading/security'

const MAX_SELECTION_LENGTH = 500

const RequestSchema = z.object({
  action: z.enum(['translate', 'explain_grammar', 'simplify', 'show_structure', 'cloze', 'ask_tutor', 'save_phrase']),
  selectedText: z.string().min(1).max(MAX_SELECTION_LENGTH),
  sentence: z.string().min(1).max(1000),
  cefrLevel: z.enum(['A1', 'A2', 'B1', 'B2']).default('B1'),
  language: z.enum(['ARABIC', 'FRENCH', 'NONE']).default('NONE'),
  passageSlug: z.string().optional(),
  attemptId: z.string().optional(),
  startIndex: z.number().int().min(0).optional(),
  endIndex: z.number().int().min(1).optional(),
})

const ActionResultSchema = z.object({
  action: z.string(),
  input: z.string(),
  output: z.string(),
  clozeCard: z
    .object({
      front: z.string(),
      back: z.string(),
      hint: z.string().optional(),
    })
    .optional(),
})

async function getUser() {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } },
  )
  return supabase.auth.getUser()
}

async function callGemini(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY not configured')
  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' })
  const result = await model.generateContent(prompt)
  return result.response.text().trim()
}

function buildPrompt(action: string, selectedText: string, sentence: string, cefrLevel: string, language: string) {
  const langNote =
    language === 'ARABIC'
      ? 'Include a translation in Modern Standard Arabic where relevant.'
      : language === 'FRENCH'
        ? 'Include a translation in French where relevant.'
        : ''

  switch (action) {
    case 'translate':
      return `Translate the following English text to ${language === 'ARABIC' ? 'Modern Standard Arabic' : language === 'FRENCH' ? 'French' : 'Arabic (default)'}.
Keep the translation natural and appropriate for a ${cefrLevel} learner.
Text: "${selectedText}"
Return ONLY the translation - no extra explanation.`
    case 'explain_grammar':
      return `You are an English grammar tutor for EFL learners at ${cefrLevel} level.
Explain the grammar of this phrase clearly:
Phrase: "${selectedText}"
Full sentence for context: "${sentence}"
${langNote}
Keep your explanation concise (3-5 sentences). Use simple, friendly language.`
    case 'simplify':
      return `Rewrite the following phrase or sentence in simpler English suitable for an A1-A2 reader.
Original: "${selectedText}"
Keep the core meaning. Use short words and simple structures. Return ONLY the simplified version.`
    case 'show_structure':
      return `Label the grammatical function of each part of this phrase/sentence:
"${selectedText}"
Format your answer as a list: [word or phrase] -> [function], for example subject, main verb, direct object, adverb of time, relative clause.
Keep explanations very short (3-5 words each). ${cefrLevel} level.`
    case 'cloze':
      return `Create a cloze (fill-in-the-gap) exercise card from this phrase for a ${cefrLevel} English learner.
Original: "${selectedText}"
Replace the most useful vocabulary or grammar word with a gap [___].
Return JSON only, no extra text:
{
  "front": "Sentence with the gap",
  "back": "The correct word",
  "hint": "Brief hint (optional)"
}`
    case 'ask_tutor':
      return `You are "Alex", a friendly English tutor for FluentPath. The learner at ${cefrLevel} level selected this phrase and wants help:
"${selectedText}"
Context sentence: "${sentence}"
${langNote}
Answer in 2-4 sentences. Be warm, clear and encouraging.`
    default:
      return `Explain: "${selectedText}"`
  }
}

async function validatePassageSelection(input: { passageSlug?: string; selectedText: string; startIndex?: number; endIndex?: number }) {
  if (!input.passageSlug || input.startIndex === undefined || input.endIndex === undefined) return null

  const passage = await prisma.readingPassage.findUnique({
    where: { slug: input.passageSlug },
    select: { content: true },
  })
  if (!passage) return 'Passage not found'

  const offsets = validateSelectionOffsets(passage.content, input.selectedText, {
    startIndex: input.startIndex,
    endIndex: input.endIndex,
  })
  return offsets.valid ? null : 'Selection offsets do not match the passage text.'
}

export async function POST(req: NextRequest) {
  try {
    const { data: { user } } = await getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const body = await req.json()
    const parsed = RequestSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request', details: parsed.error }, { status: 400 })
    }

    const { action, selectedText, sentence, cefrLevel, language, attemptId, passageSlug, startIndex, endIndex } = parsed.data

    const lockedReason = await getLockedReadingAssistanceReason(user.id, { passageSlug, attemptId })
    if (lockedReason) return NextResponse.json({ error: lockedReason }, { status: 403 })

    const offsetError = await validatePassageSelection({ passageSlug, selectedText, startIndex, endIndex })
    if (offsetError) {
      return NextResponse.json({ error: offsetError }, { status: offsetError === 'Passage not found' ? 404 : 400 })
    }

    if (action === 'save_phrase') {
      const entry = await prisma.phrasebookEntry.create({
        data: {
          userId: user.id,
          phrase: selectedText,
          context: sentence,
          tags: ['reading', cefrLevel.toLowerCase()],
        },
      })
      return NextResponse.json({
        result: {
          action: 'save_phrase',
          input: selectedText,
          output: 'Phrase saved to your Phrasebook.',
          phrasebookId: entry.id,
        },
        source: 'database',
      })
    }

    const prompt = buildPrompt(action, selectedText, sentence, cefrLevel, language)
    const aiText = await callGemini(prompt)

    if (action === 'cloze') {
      try {
        const jsonMatch = aiText.match(/\{[\s\S]*\}/)
        if (!jsonMatch) throw new Error('No JSON in response')
        const card = JSON.parse(jsonMatch[0])
        const validated = ActionResultSchema.parse({
          action,
          input: selectedText,
          output: aiText,
          clozeCard: card,
        })
        return NextResponse.json({ result: validated, source: 'ai' })
      } catch {
        return NextResponse.json({
          result: { action, input: selectedText, output: aiText },
          source: 'ai',
        })
      }
    }

    const result = ActionResultSchema.parse({
      action,
      input: selectedText,
      output: aiText,
    })

    return NextResponse.json({ result, source: 'ai' })
  } catch (error) {
    console.error('[reading/action] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
