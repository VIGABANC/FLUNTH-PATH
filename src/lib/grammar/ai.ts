import { GoogleGenerativeAI } from '@google/generative-ai'
import { z } from 'zod'

export const GrammarFeedbackSchema = z.object({
  correctness: z.enum(['correct', 'partially_correct', 'incorrect']),
  learnerAnswer: z.string(),
  correctedAnswer: z.string().nullable(),
  errorCategory: z.enum(['TENSE', 'AGREEMENT', 'WORD_ORDER', 'ARTICLE', 'PREPOSITION', 'SPELLING', 'VOCABULARY']).nullable(),
  cefrLevel: z.string(),
  explanation: z.string(),
  rule: z.string(),
  originalExample: z.string(),
  mistakeBankAction: z.boolean(),
  confidence: z.number().min(0).max(1),
  providerStatus: z.enum(['analysed', 'unavailable']).default('analysed'),
})

export const GrammarTutorSchema = z.object({
  response: z.string(),
  blockedAnswerReveal: z.boolean(),
  promptVersion: z.string(),
  providerStatus: z.enum(['analysed', 'unavailable']).default('analysed'),
})

export type GrammarFeedback = z.infer<typeof GrammarFeedbackSchema>
export type GrammarTutorReply = z.infer<typeof GrammarTutorSchema>

function extractJson(text: string) {
  const fenced = text.match(/```json\s*([\s\S]*?)```/i)
  if (fenced) return fenced[1]
  const first = text.indexOf('{')
  const last = text.lastIndexOf('}')
  if (first >= 0 && last > first) return text.slice(first, last + 1)
  return text
}

export async function generateGrammarFeedback(input: {
  promptVersion: number
  lessonTitle: string
  cefrLevel: string
  exercisePrompt: string
  learnerAnswer: string
}): Promise<GrammarFeedback> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return GrammarFeedbackSchema.parse({
      correctness: 'partially_correct',
      learnerAnswer: input.learnerAnswer,
      correctedAnswer: null,
      errorCategory: null,
      cefrLevel: input.cefrLevel,
      explanation: 'AI feedback is currently unavailable, so this open answer was saved for later review.',
      rule: 'Open grammar production',
      originalExample: 'I write one clear sentence.',
      mistakeBankAction: false,
      confidence: 0,
      providerStatus: 'unavailable',
    })
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({
    model: process.env.GEMINI_GRAMMAR_MODEL || 'gemini-2.0-flash-exp',
    generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
  })
  const result = await model.generateContent(`Return only JSON matching this schema:
correctness: correct|partially_correct|incorrect
learnerAnswer: string
correctedAnswer: string|null
errorCategory: TENSE|AGREEMENT|WORD_ORDER|ARTICLE|PREPOSITION|SPELLING|VOCABULARY|null
cefrLevel: string
explanation: string
rule: string
originalExample: string
mistakeBankAction: boolean
confidence: number 0..1

Lesson: ${input.lessonTitle}
Level: ${input.cefrLevel}
Prompt: ${input.exercisePrompt}
Learner answer: ${input.learnerAnswer}

Use original examples only. Do not reveal fixed-answer keys.`)

  const parsed = JSON.parse(extractJson(result.response.text()))
  return GrammarFeedbackSchema.parse({ ...parsed, providerStatus: 'analysed' })
}

export async function generateGrammarTutorReply(input: {
  lessonTitle: string
  cefrLevel: string
  isGradedCheckpoint: boolean
  question: string
  promptVersion: number
}): Promise<GrammarTutorReply> {
  const lowerQuestion = input.question.toLowerCase()
  const askingForAnswer = /\b(answer|correct option|which option|tell me)\b/.test(lowerQuestion)
  if (input.isGradedCheckpoint && askingForAnswer) {
    return GrammarTutorSchema.parse({
      response: 'I cannot reveal checkpoint answers. I can explain the grammar rule and help you choose by checking the subject, verb form, and meaning.',
      blockedAnswerReveal: true,
      promptVersion: `TUTOR_RESPONSE@${input.promptVersion}`,
      providerStatus: 'analysed',
    })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return GrammarTutorSchema.parse({
      response: `AI Tutor is unavailable right now. For ${input.lessonTitle}, review the rule table and compare your sentence with the original examples.`,
      blockedAnswerReveal: false,
      promptVersion: `TUTOR_RESPONSE@${input.promptVersion}`,
      providerStatus: 'unavailable',
    })
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({
    model: process.env.GEMINI_GRAMMAR_MODEL || 'gemini-2.0-flash-exp',
    generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
  })
  const result = await model.generateContent(`Return JSON with response, blockedAnswerReveal, promptVersion.
You are a CEFR ${input.cefrLevel} grammar tutor for the lesson "${input.lessonTitle}".
Question: ${input.question}
Checkpoint mode: ${input.isGradedCheckpoint}
If checkpoint mode is true, do not reveal exact answers. Explain rules only.
promptVersion: TUTOR_RESPONSE@${input.promptVersion}`)

  const parsed = JSON.parse(extractJson(result.response.text()))
  return GrammarTutorSchema.parse({ ...parsed, providerStatus: 'analysed' })
}
