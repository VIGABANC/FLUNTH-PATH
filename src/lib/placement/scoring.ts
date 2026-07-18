import type { CefrLevel, Skill } from '@prisma/client'

import type { PlacementItem } from './content'

export type PlacementConfidence = 'low' | 'medium' | 'high'
export type PlacementAssessedSkill = 'grammar' | 'vocabulary' | 'reading'
export type PlacementSkillName = PlacementAssessedSkill | 'listening' | 'writing' | 'speaking'

export type PlacementResponseForScoring = {
  questionId: string
  userAnswer: string
  isCorrect: boolean
  question: {
    skill: Skill
    cefrLevel: CefrLevel
    conceptTags: string[]
  }
}

export type PlacementSkillEstimate = {
  skill: PlacementSkillName
  status: 'estimated' | 'not_assessed'
  level: CefrLevel | null
  scorePercent: number | null
  confidence: PlacementConfidence
  evidenceCount: number
  strengths: string[]
  gaps: string[]
}

export type PlacementScoreResult = {
  grammarScore: number
  vocabScore: number
  readingScore: number
  overallCefr: CefrLevel
  recommendedStart: CefrLevel
  confidence: PlacementConfidence
  evidenceCount: number
  skillEstimates: PlacementSkillEstimate[]
  strengths: string[]
  gaps: string[]
  weakConcepts: string[]
}

const cefrRank: Record<CefrLevel, number> = {
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
}

const cefrByRank: Record<number, CefrLevel> = {
  1: 'A1',
  2: 'A2',
  3: 'B1',
  4: 'B2',
}

const assessedSkillMap = {
  GRAMMAR: 'grammar',
  VOCABULARY: 'vocabulary',
  READING: 'reading',
} as const satisfies Partial<Record<Skill, PlacementAssessedSkill>>

function normalizeAnswer(value: string) {
  return value
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.?!]+$/g, '')
    .toLowerCase()
}

export function isPlacementAnswerCorrect(answer: string, correctAnswer: string, acceptableAnswers: string[] = []) {
  const normalized = normalizeAnswer(answer)
  return [correctAnswer, ...acceptableAnswers].some((candidate) => normalizeAnswer(candidate) === normalized)
}

function levelFromEvidence(responses: PlacementResponseForScoring[]): CefrLevel {
  if (responses.length === 0) return 'A1'

  const correct = responses.filter((response) => response.isCorrect)
  if (correct.length === 0) return 'A1'

  return cefrByRank[Math.max(...correct.map((response) => cefrRank[response.question.cefrLevel]))]
}

function confidenceForEvidence(evidenceCount: number, scorePercent: number): PlacementConfidence {
  if (evidenceCount >= 4 && (scorePercent >= 75 || scorePercent <= 35)) return 'high'
  if (evidenceCount >= 3) return 'medium'
  return 'low'
}

function conceptSummary(responses: PlacementResponseForScoring[], correct: boolean) {
  const counts = new Map<string, number>()
  responses
    .filter((response) => response.isCorrect === correct)
    .flatMap((response) => response.question.conceptTags)
    .forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1))

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4)
    .map(([tag]) => tag)
}

function scoreForSkill(skill: PlacementAssessedSkill, responses: PlacementResponseForScoring[]): PlacementSkillEstimate {
  const prismaSkill = skill === 'grammar' ? 'GRAMMAR' : skill === 'vocabulary' ? 'VOCABULARY' : 'READING'
  const skillResponses = responses.filter((response) => response.question.skill === prismaSkill)
  const evidenceCount = skillResponses.length
  const correctCount = skillResponses.filter((response) => response.isCorrect).length
  const scorePercent = evidenceCount ? Math.round((correctCount / evidenceCount) * 100) : 0

  return {
    skill,
    status: 'estimated',
    level: levelFromEvidence(skillResponses),
    scorePercent,
    confidence: confidenceForEvidence(evidenceCount, scorePercent),
    evidenceCount,
    strengths: conceptSummary(skillResponses, true),
    gaps: conceptSummary(skillResponses, false),
  }
}

export function scorePlacement(responses: PlacementResponseForScoring[]): PlacementScoreResult {
  const assessedSkills: PlacementAssessedSkill[] = ['grammar', 'vocabulary', 'reading']
  const assessed = assessedSkills.map((skill) => scoreForSkill(skill, responses))
  const unassessed: PlacementSkillEstimate[] = ['listening', 'writing', 'speaking'].map((skill) => ({
    skill: skill as PlacementSkillName,
    status: 'not_assessed',
    level: null,
    scorePercent: null,
    confidence: 'low',
    evidenceCount: 0,
    strengths: [],
    gaps: [],
  }))

  const assessedRanks = assessed.map((estimate) => cefrRank[estimate.level ?? 'A1'])
  const recommendedStart = cefrByRank[Math.max(1, Math.min(...assessedRanks))]
  const averageRank = Math.round(assessedRanks.reduce((total, rank) => total + rank, 0) / assessedRanks.length)
  const evidenceCount = responses.length
  const averageScore = Math.round(
    assessed.reduce((total, estimate) => total + (estimate.scorePercent ?? 0), 0) / assessed.length,
  )
  const confidence = confidenceForEvidence(evidenceCount, averageScore)
  const strengths = [...new Set(assessed.flatMap((estimate) => estimate.strengths))].slice(0, 6)
  const gaps = [...new Set(assessed.flatMap((estimate) => estimate.gaps))].slice(0, 6)

  return {
    grammarScore: assessed.find((estimate) => estimate.skill === 'grammar')?.scorePercent ?? 0,
    vocabScore: assessed.find((estimate) => estimate.skill === 'vocabulary')?.scorePercent ?? 0,
    readingScore: assessed.find((estimate) => estimate.skill === 'reading')?.scorePercent ?? 0,
    overallCefr: cefrByRank[averageRank],
    recommendedStart,
    confidence,
    evidenceCount,
    skillEstimates: [...assessed, ...unassessed],
    strengths,
    gaps,
    weakConcepts: gaps,
  }
}

export function safePlacementQuestion(item: PlacementItem) {
  return {
    id: item.id,
    skill: item.skill,
    cefrLevel: item.cefrLevel,
    itemType: item.itemType,
    conceptTags: item.conceptTags,
    question: item.question,
    options: item.options,
    orderIndex: item.orderIndex,
  }
}

export function skillLabel(skill: PlacementSkillName) {
  return skill[0].toUpperCase() + skill.slice(1)
}

export function assessedSkillFromPrisma(skill: Skill) {
  if (skill !== 'GRAMMAR' && skill !== 'VOCABULARY' && skill !== 'READING') return undefined
  return assessedSkillMap[skill]
}
