import { z } from 'zod'

export const BandSchema = z.union([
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

export const TextSpanSchema = z.object({
  start: z.number().int().nonnegative(),
  end: z.number().int().positive(),
  text: z.string(),
}).superRefine((span, ctx) => {
  if (span.end <= span.start) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'end must be greater than start',
    })
  }
})

export const EvidenceSchema = z.object({
  type: z.enum(['strength', 'limitation', 'limiting_feature']),
  claim: z.string().min(1).max(500),
  spans: z.array(TextSpanSchema).max(5),
})

export const CriterionSchema = z.object({
  criterion: z.enum([
    'task_achievement',
    'task_response',
    'coherence_cohesion',
    'lexical_resource',
    'grammatical_range_accuracy',
  ]),
  anchorBand: z.number().int().min(0).max(9),
  band: BandSchema,
  confidence: z.enum(['low', 'medium', 'high']),
  summary: z.string().min(1).max(800),
  evidence: z.array(EvidenceSchema).min(1).max(12),
  nextBandActions: z.array(z.string().min(1).max(250)).min(1).max(4),
})

export const WritingErrorSchema = z.object({
  id: z.string(),
  span: TextSpanSchema,
  category: z.enum([
    'task_coverage',
    'position',
    'idea_development',
    'data_accuracy',
    'overview',
    'tone_register',
    'organisation',
    'paragraphing',
    'cohesive_device',
    'reference',
    'repetition',
    'word_choice',
    'collocation',
    'word_form',
    'spelling',
    'article',
    'agreement',
    'tense_aspect',
    'verb_form',
    'word_order',
    'preposition',
    'clause_structure',
    'sentence_boundary',
    'punctuation',
    'other',
  ]),
  severity: z.enum(['minor', 'moderate', 'major']),
  original: z.string(),
  correction: z.string().nullable(),
  explanation: z.string().min(1).max(500),
  relatedGrammarLessonId: z.string().nullable(),
  flashcardCandidate: z.boolean(),
})

export const TaskComplianceSchema = z.object({
  taskType: z.enum([
    'general_english',
    'academic_task_1',
    'general_task_1',
    'task_2',
  ]),
  rawWordCount: z.number().int().nonnegative(),
  effectiveWordCount: z.number().int().nonnegative(),
  minimumWordCount: z.number().int().positive().nullable(),
  underlength: z.boolean(),
  connectedText: z.boolean(),
  primarilyEnglish: z.boolean(),
  copiedPromptWordCount: z.number().int().nonnegative(),
  promptRequirements: z.array(z.object({
    requirementId: z.string(),
    addressed: z.enum(['yes', 'partly', 'no', 'not_applicable']),
    evidence: z.array(TextSpanSchema).max(3),
    note: z.string().max(300),
  })).max(12),
  overviewPresent: z.boolean().nullable(),
  purposeClear: z.boolean().nullable(),
  toneAppropriate: z.boolean().nullable(),
  positionClear: z.boolean().nullable(),
})

export const WritingAssessmentSchema = z.object({
  schemaVersion: z.literal('1.0'),
  assessmentStatus: z.enum([
    'completed',
    'insufficient_response',
    'needs_task_data',
    'needs_review',
    'failed',
  ]),
  assessmentType: z.enum(['cefr_practice', 'ielts_practice']),
  taskId: z.string(),
  taskVersion: z.number().int().positive(),
  submissionId: z.string(),
  submissionHash: z.string(),
  rubricVersion: z.string(),
  promptVersion: z.string(),
  provider: z.string(),
  model: z.string(),
  taskCompliance: TaskComplianceSchema,
  criteria: z.array(CriterionSchema).length(4),
  taskPracticeBand: BandSchema.nullable(),
  confidence: z.enum(['low', 'medium', 'high']),
  scoreRationale: z.string().min(1).max(1200),
  strengths: z.array(z.string().min(1).max(300)).max(6),
  priorityActions: z.array(z.object({
    priority: z.number().int().min(1).max(5),
    action: z.string().min(1).max(300),
    relatedCriterion: z.enum([
      'task_achievement',
      'task_response',
      'coherence_cohesion',
      'lexical_resource',
      'grammatical_range_accuracy',
    ]),
    relatedLessonId: z.string().nullable(),
  })).min(1).max(5),
  errors: z.array(WritingErrorSchema).max(80),
  improvedOutline: z.array(z.string().min(1).max(400)).max(10),
  vocabularySuggestions: z.array(z.object({
    original: z.string(),
    suggestion: z.string(),
    reason: z.string(),
    useWithCaution: z.boolean(),
  })).max(12),
  reviewFlags: z.array(z.string()).max(20),
  disclaimer: z.literal(
    'This is an AI-generated practice estimate, not an official IELTS result.'
  ),
})

export type WritingAssessmentType = z.infer<typeof WritingAssessmentSchema>
export type WritingErrorType = z.infer<typeof WritingErrorSchema>
export type CriterionType = z.infer<typeof CriterionSchema>
