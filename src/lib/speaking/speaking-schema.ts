import { z } from 'zod'

export const SpeakingBandSchema = z.union([
  z.literal(0), z.literal(0.5),
  z.literal(1), z.literal(1.5),
  z.literal(2), z.literal(2.5),
  z.literal(3), z.literal(3.5),
  z.literal(4), z.literal(4.5),
  z.literal(5), z.literal(5.5),
  z.literal(6), z.literal(6.5),
  z.literal(7), z.literal(7.5),
  z.literal(8), z.literal(8.5),
  z.literal(9),
])

export const SpeakingEvidenceSchema = z.object({
  startMs: z.number().int().nonnegative().optional(),
  endMs: z.number().int().nonnegative().optional(),
  transcriptText: z.string().min(1).max(500).optional(),
  claim: z.string().min(1).max(500),
}).superRefine((evidence, ctx) => {
  if (evidence.startMs !== undefined && evidence.endMs !== undefined && evidence.endMs <= evidence.startMs) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'endMs must be greater than startMs' })
  }
  if (!evidence.transcriptText && evidence.startMs === undefined) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'evidence needs transcript text or a timestamp' })
  }
})

export const SpeakingCriterionSchema = z.object({
  name: z.enum([
    'Fluency and Coherence',
    'Lexical Resource',
    'Grammatical Range and Accuracy',
    'Pronunciation',
    'Task Completion',
    'Clarity',
    'Interaction',
  ]),
  bandOrLevelEstimate: z.union([SpeakingBandSchema, z.string()]).nullable(),
  confidence: z.enum(['low', 'medium', 'high']),
  summary: z.string().min(1).max(800),
  evidence: z.array(SpeakingEvidenceSchema).min(1).max(8),
  actions: z.array(z.string().min(1).max(240)).min(1).max(5),
})

export const SpeakingAssessmentSchema = z.object({
  schemaVersion: z.literal('1.0'),
  status: z.enum(['completed', 'partial', 'needs_review', 'failed']),
  mode: z.enum(['cefr_practice', 'ielts_practice']),
  transcript: z.string().min(1),
  transcriptionConfidence: z.number().min(0).max(1).optional(),
  audioQuality: z.enum(['poor', 'usable', 'good']),
  criteria: z.array(SpeakingCriterionSchema).min(3).max(7),
  confidence: z.enum(['low', 'medium', 'high']),
  pronunciationAssessed: z.boolean(),
  fillerWords: z.array(z.object({ word: z.string(), count: z.number().int().nonnegative() })).max(12),
  repeatedPhrases: z.array(z.string()).max(12),
  grammarIssues: z.array(z.object({
    original: z.string(),
    correction: z.string(),
    explanation: z.string(),
    relatedLessonId: z.string().optional(),
  })).max(24),
  vocabularySuggestions: z.array(z.object({
    original: z.string(),
    suggestion: z.string(),
    reason: z.string(),
  })).max(12),
  priorityActions: z.array(z.string().min(1).max(240)).min(1).max(5),
  relatedLessons: z.array(z.object({
    id: z.string(),
    title: z.string(),
    reason: z.string(),
  })).max(8),
  unofficialNotice: z.literal('This is an AI-generated practice estimate, not an official IELTS result.'),
}).superRefine((assessment, ctx) => {
  const pronunciation = assessment.criteria.find(c => c.name === 'Pronunciation')
  if (!assessment.pronunciationAssessed && pronunciation?.bandOrLevelEstimate !== null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Pronunciation must be null when audio was not analysed.',
      path: ['criteria'],
    })
  }
  if (!assessment.pronunciationAssessed && pronunciation && pronunciation.summary !== 'Pronunciation not assessed.') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Transcript-only pronunciation summary must say "Pronunciation not assessed."',
      path: ['criteria'],
    })
  }
  for (const [criterionIndex, criterion] of assessment.criteria.entries()) {
    for (const [evidenceIndex, evidence] of criterion.evidence.entries()) {
      if (evidence.transcriptText && !assessment.transcript.toLowerCase().includes(evidence.transcriptText.toLowerCase())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Transcript evidence must appear in the transcript.',
          path: ['criteria', criterionIndex, 'evidence', evidenceIndex, 'transcriptText'],
        })
      }
    }
  }
})

export type SpeakingAssessmentType = z.infer<typeof SpeakingAssessmentSchema>
export type SpeakingCriterionType = z.infer<typeof SpeakingCriterionSchema>
