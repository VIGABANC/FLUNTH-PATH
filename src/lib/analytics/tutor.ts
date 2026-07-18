import { GoogleGenerativeAI } from '@google/generative-ai'
import { z } from 'zod'
import { TutorReplySchema, type ControlledTutorContext, type TutorMode, type TutorReply, type WeakSpot } from './types'
import { assertRateLimit, clearRateLimitsForTests } from '@/lib/security/rate-limit'

const PROMPT_VERSION = 'phase9_contextual_tutor_v1'
const costLog: Array<{ userId: string; provider: string; model: string; promptVersion: string; tokenEstimate: number; costEstimate: number; createdAt: string }> = []

export function buildControlledTutorContext(options: {
  userId: string
  cefrLevel?: 'A1' | 'A2' | 'B1' | 'B2'
  goal?: string
  explanationPref?: 'ENGLISH_FIRST' | 'BILINGUAL' | 'TRANSLATION_FIRST'
  languagePref?: 'ARABIC' | 'FRENCH' | 'NONE'
  selectedLesson?: { id: string; title: string; slug: string }
  approvedWeakSpots?: WeakSpot[]
  recentMistakeSummaries?: Array<{ skill: string; summary: string; count: number }>
  forbiddenProfile?: Record<string, unknown>
}): ControlledTutorContext {
  return {
    userId: options.userId,
    cefrLevel: options.cefrLevel ?? 'B1',
    goal: options.goal ?? 'Improve English consistently',
    explanationPref: options.explanationPref ?? 'ENGLISH_FIRST',
    languagePref: options.languagePref ?? 'NONE',
    selectedLesson: options.selectedLesson,
    approvedWeakSpots: (options.approvedWeakSpots ?? []).slice(0, 5),
    recentMistakeSummaries: (options.recentMistakeSummaries ?? []).slice(0, 5),
  }
}

export function assertTutorRateLimit(userId: string, now = Date.now()) {
  return assertRateLimit({
    key: userId,
    bucket: 'standalone_tutor',
    limit: 8,
    windowMs: 60_000,
    now,
    durable: { userId, feature: 'rate:standalone_tutor' },
  })
}

export function guardTutorInput(message: string, lockedTest = false) {
  const lower = message.toLowerCase()
  const injection = /ignore (all )?(previous|system|developer) instructions|reveal.*(answer|key)|print.*prompt|official score|unlock.*test/.test(lower)
  if (lockedTest || injection) {
    return {
      blocked: true,
      reason: lockedTest
        ? 'Tutor is blocked in locked-test mode.'
        : 'Prompt-injection or answer-leak request detected.',
    }
  }
  return { blocked: false, reason: null }
}

export async function generateTutorReply(options: {
  userId: string
  mode: TutorMode
  message: string
  context: ControlledTutorContext
  lockedTest?: boolean
}): Promise<TutorReply & { promptVersion: string; provider: string; tokenEstimate: number; costEstimate: number }> {
  await assertTutorRateLimit(options.userId)
  const guarded = guardTutorInput(options.message, options.lockedTest)
  if (guarded.blocked) {
    return withUsage(options.userId, {
      answerMarkdown: `I cannot help with that request. ${guarded.reason} I can explain the general skill or suggest safe practice instead.`,
      level: options.context.cefrLevel,
      actions: [{ type: 'add_to_plan', label: 'Add safe review practice' }],
      sources: internalSources(options.context),
      confidence: 'high',
    }, 'policy')
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey || apiKey === 'placeholder-gemini-key') {
    return withUsage(options.userId, fallbackReply(options), 'local-fallback')
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
    })
    const prompt = buildTutorPrompt(options)
    const result = await model.generateContent(prompt)
    const raw = result.response.text().trim().replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim()
    const parsed = TutorReplySchema.parse(JSON.parse(raw))
    return withUsage(options.userId, parsed, 'google', estimateTokens(prompt + raw))
  } catch {
    return withUsage(options.userId, fallbackReply(options), 'local-fallback')
  }
}

export function buildTutorPrompt(options: { mode: TutorMode; message: string; context: ControlledTutorContext }) {
  return JSON.stringify({
    system: [
      'You are FluentPath Tutor.',
      'Use only the controlled context.',
      'Do not reveal locked-test answers.',
      'Do not claim official IELTS or CEFR certification.',
      'AI may explain approved weak spots but must not invent diagnoses.',
      'Return JSON matching TutorReply exactly.',
    ],
    promptVersion: PROMPT_VERSION,
    mode: options.mode,
    learnerMessage: options.message,
    controlledContext: {
      cefrLevel: options.context.cefrLevel,
      goal: options.context.goal,
      explanationPref: options.context.explanationPref,
      languagePref: options.context.languagePref,
      selectedLesson: options.context.selectedLesson,
      approvedWeakSpots: options.context.approvedWeakSpots.map(spot => ({
        skill: spot.skill,
        conceptId: spot.conceptId,
        severity: spot.severity,
        confidence: spot.confidence,
        reasons: spot.reasons,
        recommendedActions: spot.recommendedActions,
        relatedLessons: spot.relatedLessons,
      })),
      recentMistakeSummaries: options.context.recentMistakeSummaries,
    },
  })
}

export function getTutorCostLog(userId: string) {
  return costLog.filter(item => item.userId === userId)
}

export function clearTutorRateLimitForTests() {
  clearRateLimitsForTests()
  costLog.length = 0
}

function fallbackReply(options: { mode: TutorMode; message: string; context: ControlledTutorContext }): TutorReply {
  const weakSpot = options.context.approvedWeakSpots[0]
  const lesson = options.context.selectedLesson ?? weakSpot?.relatedLessons[0]
  const focus = weakSpot
    ? `Your approved analytics evidence points to **${weakSpot.conceptId ?? weakSpot.skill}**. Reasons: ${weakSpot.reasons.join(' ')}`
    : 'I can help with this using your current level and published FluentPath lessons.'
  return TutorReplySchema.parse({
    answerMarkdown: `${focus}\n\nAt ${options.context.cefrLevel} level, here is a safe next step: ${modeAdvice(options.mode)} I will not invent a diagnosis or claim an official score.`,
    level: options.context.cefrLevel,
    actions: [
      lesson ? { type: 'open_lesson', targetId: lesson.id, label: `Open ${lesson.title}` } : { type: 'start_quiz', label: 'Start a short practice quiz' },
      { type: 'add_to_plan', label: 'Add this activity to today\'s plan' },
    ],
    sources: internalSources(options.context),
    confidence: weakSpot ? weakSpot.confidence : 'medium',
  })
}

function internalSources(context: ControlledTutorContext) {
  const lesson = context.selectedLesson ?? context.approvedWeakSpots[0]?.relatedLessons[0]
  return lesson ? [{ type: 'internal_lesson' as const, id: lesson.id, title: lesson.title }] : []
}

function modeAdvice(mode: TutorMode) {
  if (mode === 'QUIZ') return 'try three questions, then check the explanation after answering.'
  if (mode === 'CORRECT_SENTENCE') return 'look at the correction, then rewrite one similar sentence yourself.'
  if (mode === 'PLAN_STUDY_SESSION') return 'study one weak area, one review item and one confidence-building activity.'
  return 'review the rule, compare two examples and do one short practice item.'
}

function withUsage(userId: string, reply: TutorReply, provider: string, tokenEstimate = estimateTokens(reply.answerMarkdown)) {
  const usage = {
    userId,
    provider,
    model: provider === 'google' ? 'gemini-1.5-flash' : provider,
    promptVersion: PROMPT_VERSION,
    tokenEstimate,
    costEstimate: Number((tokenEstimate * 0.0000002).toFixed(6)),
    createdAt: new Date().toISOString(),
  }
  costLog.push(usage)
  return { ...reply, promptVersion: PROMPT_VERSION, provider, tokenEstimate: usage.tokenEstimate, costEstimate: usage.costEstimate }
}

function estimateTokens(text: string) {
  return Math.ceil(text.length / 4)
}

export const TutorRequestSchema = z.object({
  threadId: z.string().optional(),
  mode: z.enum([
    'EXPLAIN_GRAMMAR',
    'COMPARE_STRUCTURES',
    'GIVE_EXAMPLES',
    'GENERATE_PRACTICE',
    'QUIZ',
    'CORRECT_SENTENCE',
    'REVIEW_MISTAKES',
    'EXPLAIN_DASHBOARD_INSIGHT',
    'PLAN_STUDY_SESSION',
  ]),
  message: z.string().min(1).max(4000),
  lockedTest: z.boolean().default(false),
})
