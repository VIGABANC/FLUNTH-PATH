export type IeltsTestType = 'ACADEMIC' | 'GENERAL_TRAINING'

export type IeltsSkill = 'LISTENING' | 'READING' | 'WRITING' | 'SPEAKING'

export type IeltsQuestionType =
  | 'MULTIPLE_CHOICE'
  | 'MULTIPLE_CHOICE_MULTIPLE'
  | 'MATCHING'
  | 'MATCHING_INFORMATION'
  | 'PLAN_MAP_DIAGRAM_LABELLING'
  | 'PLAN_LABELLING'
  | 'MAP_LABELLING'
  | 'DIAGRAM_LABELLING'
  | 'FORM_COMPLETION'
  | 'NOTE_COMPLETION'
  | 'TABLE_COMPLETION'
  | 'FLOWCHART_COMPLETION'
  | 'SUMMARY_COMPLETION'
  | 'SENTENCE_COMPLETION'
  | 'SHORT_ANSWER'
  | 'TRUE_FALSE_NOT_GIVEN'
  | 'YES_NO_NOT_GIVEN'
  | 'MATCHING_HEADINGS'
  | 'MATCHING_FEATURES'
  | 'MATCHING_SENTENCE_ENDINGS'

export type IeltsAnswerKey = {
  kind: 'single' | 'multiple' | 'ordered_blanks' | 'matching' | 'true_false_not_given' | 'yes_no_not_given'
  value: string | string[] | Record<string, string>
  accepted?: string[]
  variants?: Record<string, string[]>
  caseSensitive?: boolean
  ignorePunctuation?: boolean
  maxWords?: number
}

export type IeltsQuestion = {
  id: string
  number: number
  skill: IeltsSkill
  type: IeltsQuestionType
  prompt: string
  instructions: string
  options?: Array<{ value: string; label: string }>
  headings?: Array<{ value: string; label: string }>
  rows?: Array<Record<string, string>>
  imageAlt?: string
  imageData?: {
    title: string
    labels: Array<{ id: string; x: number; y: number }>
    landmarks: string[]
  }
  answerKey: IeltsAnswerKey
  wordLimit?: number
  points: number
  questionTypeTag: string
}

export type IeltsTask = {
  id: string
  title: string
  instructions: string
  passageTitle?: string
  passageText?: string
  transcript?: string
  prompt?: string
  questionIds: string[]
}

export type IeltsSection = {
  id: string
  skill: IeltsSkill
  title: string
  instructions: string
  durationMinutes: number
  tasks: IeltsTask[]
  questions: IeltsQuestion[]
}

export type IeltsConversionTable = {
  id: string
  skill: Extract<IeltsSkill, 'LISTENING' | 'READING'>
  testType: IeltsTestType | 'SHARED'
  version: number
  rows: Array<{ minRaw: number; maxRaw: number; band: number }>
  rationale: string
}

export type IeltsMockVersion = {
  id: string
  slug: string
  title: string
  testType: IeltsTestType
  version: number
  publicationDate: string
  reviewer: string
  rightsStatus: 'LICENSED' | 'ORIGINAL'
  rightsSummary: string
  sourceMetadata: Array<{ label: string; url: string; purpose: string; rightsStatus: 'REFERENCE_ONLY' | 'ORIGINAL' }>
  sections: IeltsSection[]
  conversionTables: IeltsConversionTable[]
}

export type IeltsStrategyLesson = {
  slug: string
  title: string
  skill: IeltsSkill | 'ALL'
  testType: IeltsTestType | 'SHARED'
  minutes: number
  summary: string
  steps: string[]
  practice: string
  sourceReferences: Array<{ label: string; url: string; purpose: string }>
}

export type IeltsAttemptResponse = {
  questionId: string
  value: unknown
  timeSpentSeconds?: number
  flagged?: boolean
}

export type IeltsSkillEstimate = {
  skill: IeltsSkill
  status: 'complete' | 'missing' | 'needs_assessment'
  rawScore?: number
  maxRawScore?: number
  bandEstimate?: number
  confidence: 'low' | 'medium' | 'high'
  questionTypeBreakdown?: Array<{ type: string; correct: number; total: number }>
  timingIssue?: string
}

export type IeltsMockResult = {
  mockSlug: string
  testType: IeltsTestType
  sectionEstimate: IeltsSkillEstimate[]
  overallBandEstimate: number | null
  overallArithmetic: string | null
  confidence: 'low' | 'medium' | 'high'
  weakQuestionTypes: string[]
  timingIssues: string[]
  recommendedNextPractice: string[]
  readinessScore: number
  unofficialNotice: string
}
