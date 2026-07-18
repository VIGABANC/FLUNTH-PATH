// src/app/api/reading/lookup/route.ts
// ─────────────────────────────────────────────────────────────────────────────
// Click-a-word contextual lookup: DB-first, Gemini AI fallback, Zod validation,
// cached by word+lemma+sense+contextHash+language. Server-side only.
// ─────────────────────────────────────────────────────────────────────────────

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createHash } from 'crypto'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { prisma } from '@/lib/prisma'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { getLockedReadingAssistanceReason } from '@/lib/reading/security'

// ── Zod Schemas ───────────────────────────────────────────────────────────────

const RequestSchema = z.object({
  token: z.string().min(1).max(100),
  sentence: z.string().min(1).max(1000),
  passageSlug: z.string().optional(),
  cefrLevel: z.enum(['A1', 'A2', 'B1', 'B2']).optional(),
  language: z.enum(['ARABIC', 'FRENCH', 'NONE']).default('NONE'),
})

const VerbAnalysisSchema = z.object({
  base: z.string(),
  thirdPerson: z.string(),
  past: z.string(),
  pastParticiple: z.string(),
  ingForm: z.string(),
  tenseAspectInContext: z.string(),
  explanation: z.string(),
  relatedPhrasalVerbs: z.array(z.string()).optional(),
})

const AiResultSchema = z.object({
  token: z.string(),
  lemma: z.string(),
  partOfSpeech: z.string(),
  contextualSense: z.string(),
  simpleEnglishDefinition: z.string(),
  arabicTranslation: z.string().optional(),
  frenchTranslation: z.string().optional(),
  britishIpa: z.string().optional(),
  americanIpa: z.string().optional(),
  cefrLevel: z.string().optional(),
  originalExample: z.string().optional(),
  verbAnalysis: VerbAnalysisSchema.optional(),
  confidence: z.enum(['low', 'medium', 'high']),
  needsReview: z.boolean(),
})

export type WordLookupResult = z.infer<typeof AiResultSchema>

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Simple lemmatisation: strips common English suffixes */
function normaliseLemma(token: string): string {
  const lower = token.toLowerCase().replace(/[^a-z']/g, '')
  // Common suffix stripping (approximation — DB has real lemmas)
  const rules: [RegExp, string][] = [
    [/n't$/, ''],
    [/'s$/, ''],
    [/ied$/, 'y'],
    [/ies$/, 'y'],
    [/ves$/, 'f'],
    [/oes$/, 'o'],
    [/(ss|sh|ch|x|z)es$/, '$1'],
    [/([^aeiou])s$/, '$1'],
    [/ing$/, ''],
    [/ed$/, ''],
    [/er$/, ''],
    [/est$/, ''],
  ]
  let result = lower
  for (const [pattern, replacement] of rules) {
    if (pattern.test(result)) {
      result = result.replace(pattern, replacement)
      break
    }
  }
  return result || lower
}

function contextHash(sentence: string, language: string): string {
  return createHash('sha256')
    .update(`${sentence.slice(0, 200)}::${language}`)
    .digest('hex')
    .slice(0, 16)
}

/** Build a WordLookupResult from curated DB entries */
function fromVocabEntry(
  token: string,
  entry: {
    headword: string
    lemma: string
    partOfSpeech: string
    cefrLevel: string
    simpleDefinition: string
    arabicTranslation: string | null
    frenchTranslation: string | null
    britishIpa: string | null
    americanIpa: string | null
    originalExamples: string[]
    senses: {
      definition: string
      arabicTranslation: string | null
      frenchTranslation: string | null
      cefrLevel: string
      originalExample: string
    }[]
  },
  language: string
): WordLookupResult {
  const sense = entry.senses[0]
  return {
    token,
    lemma: entry.lemma,
    partOfSpeech: entry.partOfSpeech,
    contextualSense: sense?.definition ?? entry.simpleDefinition,
    simpleEnglishDefinition: entry.simpleDefinition,
    arabicTranslation: language !== 'FRENCH' ? (sense?.arabicTranslation ?? entry.arabicTranslation ?? undefined) : undefined,
    frenchTranslation: language !== 'ARABIC' ? (sense?.frenchTranslation ?? entry.frenchTranslation ?? undefined) : undefined,
    britishIpa: entry.britishIpa ?? undefined,
    americanIpa: entry.americanIpa ?? undefined,
    cefrLevel: entry.cefrLevel,
    originalExample: sense?.originalExample ?? entry.originalExamples[0] ?? undefined,
    confidence: 'high',
    needsReview: false,
  }
}

/** Build a WordLookupResult from a Verb entry */
function fromVerbEntry(
  token: string,
  verb: {
    base: string
    lemma?: string
    cefrLevel: string
    thirdPerson: string
    pastSimple: string
    pastParticiple: string
    presentParticiple: string
    britishIpa: string | null
    americanIpa: string | null
    arabicTranslation: string
    frenchTranslation: string
    meanings: unknown
    phrasalVerbs: { phrasal: string; meaning: string }[]
  },
  sentence: string,
  language: string
): WordLookupResult {
  const meanings = verb.meanings as { definition: string; example?: string }[]
  const primaryMeaning = meanings?.[0]
  return {
    token,
    lemma: verb.base,
    partOfSpeech: 'verb',
    contextualSense: primaryMeaning?.definition ?? `To ${verb.base}`,
    simpleEnglishDefinition: primaryMeaning?.definition ?? `To ${verb.base}`,
    arabicTranslation: language !== 'FRENCH' ? verb.arabicTranslation : undefined,
    frenchTranslation: language !== 'ARABIC' ? verb.frenchTranslation : undefined,
    britishIpa: verb.britishIpa ?? undefined,
    americanIpa: verb.americanIpa ?? undefined,
    cefrLevel: verb.cefrLevel,
    originalExample: primaryMeaning?.example,
    verbAnalysis: {
      base: verb.base,
      thirdPerson: verb.thirdPerson,
      past: verb.pastSimple,
      pastParticiple: verb.pastParticiple,
      ingForm: verb.presentParticiple,
      tenseAspectInContext: inferTenseFromSentence(token, verb.base, verb.pastSimple, verb.presentParticiple, sentence),
      explanation: `"${verb.base}" is a ${(verb as { regularity?: string }).regularity?.toLowerCase() ?? ''} verb. Use it to talk about ${primaryMeaning?.definition?.toLowerCase() ?? 'this action'}.`,
      relatedPhrasalVerbs: verb.phrasalVerbs.slice(0, 3).map(p => `${p.phrasal} — ${p.meaning}`),
    },
    confidence: 'high',
    needsReview: false,
  }
}

function inferTenseFromSentence(token: string, base: string, pastSimple: string, presentParticiple: string, sentence: string): string {
  const t = token.toLowerCase()
  const s = sentence.toLowerCase()
  if (t === presentParticiple || t.endsWith('ing')) return 'Present participle / progressive form'
  if (t === pastSimple && pastSimple !== base) return 'Past simple'
  if (s.includes('have ' + base) || s.includes('has ' + base) || s.includes('had ' + base)) return 'Perfect aspect'
  if (s.includes('will ' + base) || s.includes("'ll " + base)) return 'Future simple'
  if (t === base) return 'Base form / present simple'
  return 'Verb form used in context'
}

/** Call Gemini AI for missing/ambiguous senses */
async function callGeminiForWordAnalysis(
  token: string,
  sentence: string,
  language: string
): Promise<WordLookupResult | null> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return null

  const langInstruction = language === 'ARABIC'
    ? 'Include arabicTranslation in Modern Standard Arabic.'
    : language === 'FRENCH'
    ? 'Include frenchTranslation in French.'
    : 'Set arabicTranslation and frenchTranslation to null.'

  const prompt = `You are an EFL dictionary assistant. Analyse the word or phrase below in its sentence context.
Return ONLY valid JSON matching this exact structure — no extra text:
{
  "token": "...",
  "lemma": "...",
  "partOfSpeech": "noun|verb|adjective|adverb|conjunction|preposition|other",
  "contextualSense": "meaning of the word in THIS sentence (1–2 sentences)",
  "simpleEnglishDefinition": "A1-level English explanation (max 15 words)",
  "arabicTranslation": null,
  "frenchTranslation": null,
  "britishIpa": "/.../" or null,
  "americanIpa": "/.../" or null,
  "cefrLevel": "A1|A2|B1|B2|C1|C2",
  "originalExample": "a clear, original example sentence",
  "verbAnalysis": null,
  "confidence": "low|medium|high",
  "needsReview": false
}
If the word is a verb, populate "verbAnalysis" with: {base, thirdPerson, past, pastParticiple, ingForm, tenseAspectInContext, explanation, relatedPhrasalVerbs}.
If confidence is "low", set needsReview to true.
${langInstruction}
Word: "${token}"
Sentence: "${sentence}"
Rules: Do NOT invent meanings. Only include what you are confident about.`

  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' })
    const result = await model.generateContent(prompt)
    const text = result.response.text().trim()

    // Extract JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return null

    const parsed = JSON.parse(jsonMatch[0])
    const validated = AiResultSchema.safeParse(parsed)
    if (!validated.success) return null
    return validated.data
  } catch {
    return null
  }
}

// ── Main Handler ──────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    // Auth check
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
    )
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    // Parse request
    const body = await req.json()
    const parsed = RequestSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: 'Invalid request', details: parsed.error }, { status: 400 })

    const { token, sentence, language, passageSlug } = parsed.data
    const lockedReason = await getLockedReadingAssistanceReason(user.id, { passageSlug })
    if (lockedReason) {
      return NextResponse.json({ error: lockedReason }, { status: 403 })
    }
    const lemmaGuess = normaliseLemma(token)
    const cHash = contextHash(sentence, language)

    // ── 1. Check cache ──────────────────────────────────────────────────────
    const cached = await prisma.wordLookupCache.findFirst({
      where: {
        word: token.toLowerCase(),
        contextHash: cHash,
        language,
      },
    })
    if (cached) {
      return NextResponse.json({ result: cached.result, source: 'cache' })
    }

    // ── 2. Search curated vocabulary DB ────────────────────────────────────
    const vocabEntry = await prisma.vocabularyWord.findFirst({
      where: {
        OR: [
          { headword: { equals: token, mode: 'insensitive' } },
          { lemma: { equals: lemmaGuess, mode: 'insensitive' } },
          { lemma: { equals: token.toLowerCase(), mode: 'insensitive' } },
        ],
        contentStatus: { in: ['REVIEW', 'PUBLISHED'] },
      },
      include: {
        senses: {
          orderBy: { senseNumber: 'asc' },
          take: 3,
        },
      },
    })

    if (vocabEntry) {
      const result = fromVocabEntry(token, {
        headword: vocabEntry.headword,
        lemma: vocabEntry.lemma,
        partOfSpeech: vocabEntry.partOfSpeech,
        cefrLevel: vocabEntry.cefrLevel,
        simpleDefinition: vocabEntry.simpleDefinition,
        arabicTranslation: vocabEntry.arabicTranslation,
        frenchTranslation: vocabEntry.frenchTranslation,
        britishIpa: vocabEntry.britishIpa,
        americanIpa: vocabEntry.americanIpa,
        originalExamples: vocabEntry.originalExamples,
        senses: vocabEntry.senses.map(s => ({
          definition: s.definition,
          arabicTranslation: s.arabicTranslation,
          frenchTranslation: s.frenchTranslation,
          cefrLevel: s.cefrLevel,
          originalExample: s.originalExample,
        })),
      }, language)

      // Cache it
      await prisma.wordLookupCache.upsert({
        where: { word_lemma_sense_contextHash_language: { word: token.toLowerCase(), lemma: vocabEntry.lemma, sense: vocabEntry.senses[0]?.definition ?? '', contextHash: cHash, language } },
        create: { word: token.toLowerCase(), lemma: vocabEntry.lemma, partOfSpeech: vocabEntry.partOfSpeech, sense: vocabEntry.senses[0]?.definition ?? '', contextHash: cHash, language, result: result as object },
        update: {},
      })
      return NextResponse.json({ result, source: 'database' })
    }

    // ── 3. Search Verb Atlas ────────────────────────────────────────────────
    const verbEntry = await prisma.verb.findFirst({
      where: {
        OR: [
          { base: { equals: lemmaGuess, mode: 'insensitive' } },
          { base: { equals: token.toLowerCase(), mode: 'insensitive' } },
          { pastSimple: { equals: token.toLowerCase(), mode: 'insensitive' } },
          { presentParticiple: { equals: token.toLowerCase(), mode: 'insensitive' } },
        ],
        contentStatus: { in: ['REVIEW', 'PUBLISHED'] },
      },
      include: {
        phrasalVerbs: { take: 4 },
      },
    })

    if (verbEntry) {
      const result = fromVerbEntry(token, {
        base: verbEntry.base,
        cefrLevel: verbEntry.cefrLevel,
        thirdPerson: verbEntry.thirdPerson,
        pastSimple: verbEntry.pastSimple,
        pastParticiple: verbEntry.pastParticiple,
        presentParticiple: verbEntry.presentParticiple,
        britishIpa: verbEntry.britishIpa,
        americanIpa: verbEntry.americanIpa,
        arabicTranslation: verbEntry.arabicTranslation,
        frenchTranslation: verbEntry.frenchTranslation,
        meanings: verbEntry.meanings,
        phrasalVerbs: verbEntry.phrasalVerbs,
      }, sentence, language)

      await prisma.wordLookupCache.upsert({
        where: { word_lemma_sense_contextHash_language: { word: token.toLowerCase(), lemma: verbEntry.base, sense: 'verb-primary', contextHash: cHash, language } },
        create: { word: token.toLowerCase(), lemma: verbEntry.base, partOfSpeech: 'verb', sense: 'verb-primary', contextHash: cHash, language, result: result as object },
        update: {},
      })
      return NextResponse.json({ result, source: 'verb_atlas' })
    }

    // ── 4. Gemini AI fallback ────────────────────────────────────────────────
    const aiResult = await callGeminiForWordAnalysis(token, sentence, language)
    if (aiResult) {
      // Only cache if confidence is not low
      if (aiResult.confidence !== 'low') {
        await prisma.wordLookupCache.upsert({
          where: { word_lemma_sense_contextHash_language: { word: token.toLowerCase(), lemma: aiResult.lemma, sense: aiResult.contextualSense.slice(0, 60), contextHash: cHash, language } },
          create: { word: token.toLowerCase(), lemma: aiResult.lemma, partOfSpeech: aiResult.partOfSpeech, sense: aiResult.contextualSense.slice(0, 60), contextHash: cHash, language, result: aiResult as object },
          update: {},
        })
      }
      return NextResponse.json({ result: aiResult, source: 'ai_fallback' })
    }

    // ── 5. Nothing found ─────────────────────────────────────────────────────
    return NextResponse.json({
      result: null,
      source: 'not_found',
      message: 'No definition found for this word in this context.',
    })
  } catch (error) {
    console.error('[reading/lookup] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
