import { z } from 'zod'

export const LearningEventSchema = z.object({
  id: z.string().optional(),
  userId: z.string(),
  eventType: z.enum([
    'STUDY_SESSION',
    'LESSON_COMPLETION',
    'GRAMMAR_ATTEMPT',
    'MASTERY_UPDATE',
    'VOCABULARY_REVIEW',
    'READING_ATTEMPT',
    'LISTENING_ATTEMPT',
    'WRITING_ASSESSMENT',
    'SPEAKING_ASSESSMENT',
    'IELTS_TEST',
    'ACHIEVEMENT',
  ]),
  module: z.enum(['STUDY', 'GRAMMAR', 'VOCABULARY', 'READING', 'LISTENING', 'WRITING', 'SPEAKING', 'IELTS', 'ACHIEVEMENT']),
  sourceId: z.string().min(1),
  sourceVersion: z.number().int().positive(),
  occurredAt: z.string().datetime(),
  durationSeconds: z.number().int().nonnegative().optional(),
  score: z.number().min(0).max(100).optional(),
  skillTags: z.array(z.string()).default([]),
  conceptTags: z.array(z.string()).default([]),
  metadata: z.record(z.string(), z.unknown()).default({}),
  idempotencyKey: z.string().optional(),
})

export type LearningEvent = z.infer<typeof LearningEventSchema> & {
  id: string
  idempotencyKey: string
}

export type MetricFamily =
  | 'cefr_skill_estimate'
  | 'lesson_mastery'
  | 'grammar_concept_mastery'
  | 'vocabulary_retention'
  | 'reading_performance'
  | 'listening_performance'
  | 'writing_practice_estimate'
  | 'speaking_practice_estimate'
  | 'ielts_section_estimate'
  | 'xp'
  | 'streak'
  | 'readiness'

export type WeakSpot = {
  id: string
  userId: string
  skill: string
  conceptId?: string
  severity: 'low' | 'medium' | 'high'
  confidence: 'low' | 'medium' | 'high'
  evidenceCount: number
  recentTrend: 'improving' | 'stable' | 'declining'
  reasons: string[]
  recommendedActions: string[]
  relatedLessons: Array<{ id: string; title: string; href: string }>
  sourceEventIds: string[]
}

export type AccessibleChart = {
  id: string
  title: string
  dateRange: { from: string; to: string }
  xAxisLabel: string
  yAxisLabel: string
  yDomain: [number, number]
  series: Array<{ label: string; data: Array<{ date: string; value: number }> }>
  summary: string
  emptyState: string
  table: { columns: string[]; rows: Array<Array<string | number>> }
}

export type AnalyticsDashboard = {
  metricSeparationNotice: string
  charts: AccessibleChart[]
  skillOverview: Array<{ metric: MetricFamily; label: string; value: string; confidence: 'low' | 'medium' | 'high' }>
  commonMistakes: Array<{ label: string; count: number; latestAt: string }>
  strongAreas: string[]
  weakAreas: string[]
  weakSpots: WeakSpot[]
}

export type TutorMode =
  | 'EXPLAIN_GRAMMAR'
  | 'COMPARE_STRUCTURES'
  | 'GIVE_EXAMPLES'
  | 'GENERATE_PRACTICE'
  | 'QUIZ'
  | 'CORRECT_SENTENCE'
  | 'REVIEW_MISTAKES'
  | 'EXPLAIN_DASHBOARD_INSIGHT'
  | 'PLAN_STUDY_SESSION'

export const TutorReplySchema = z.object({
  answerMarkdown: z.string(),
  level: z.enum(['A1', 'A2', 'B1', 'B2']),
  actions: z.array(z.object({
    type: z.enum(['open_lesson', 'start_quiz', 'create_card', 'add_to_plan']),
    targetId: z.string().optional(),
    label: z.string(),
  })),
  sources: z.array(z.object({
    type: z.literal('internal_lesson'),
    id: z.string(),
    title: z.string(),
  })),
  confidence: z.enum(['low', 'medium', 'high']),
})

export type TutorReply = z.infer<typeof TutorReplySchema>

export type ControlledTutorContext = {
  userId: string
  cefrLevel: 'A1' | 'A2' | 'B1' | 'B2'
  goal: string
  explanationPref: 'ENGLISH_FIRST' | 'BILINGUAL' | 'TRANSLATION_FIRST'
  languagePref: 'ARABIC' | 'FRENCH' | 'NONE'
  selectedLesson?: { id: string; title: string; slug: string }
  approvedWeakSpots: WeakSpot[]
  recentMistakeSummaries: Array<{ skill: string; summary: string; count: number }>
}
