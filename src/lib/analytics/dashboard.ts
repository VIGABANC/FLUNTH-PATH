import type { AccessibleChart, AnalyticsDashboard, LearningEvent, MetricFamily } from './types'
import { detectWeakSpots } from './weak-spots'

export function buildAnalyticsDashboard(userId: string, events: LearningEvent[], rangeDays = 28): AnalyticsDashboard {
  const end = new Date()
  const start = new Date(end.getTime() - (rangeDays - 1) * 24 * 60 * 60 * 1000)
  const inRange = events.filter(event => new Date(event.occurredAt) >= start && new Date(event.occurredAt) <= end)
  const weakSpots = detectWeakSpots(inRange, userId)
  const charts = [
    weeklyActivityChart(inRange, start, end),
    moduleScoreChart(inRange, start, end, 'READING_ATTEMPT', 'Reading question types', 'Reading score'),
    moduleScoreChart(inRange, start, end, 'LISTENING_ATTEMPT', 'Listening question types', 'Listening score'),
    criterionChart(inRange, start, end, ['WRITING_ASSESSMENT'], 'Writing criterion trends'),
    criterionChart(inRange, start, end, ['SPEAKING_ASSESSMENT'], 'Speaking criterion trends'),
    moduleScoreChart(inRange, start, end, 'IELTS_TEST', 'IELTS trends', 'IELTS section estimate'),
  ]
  return {
    metricSeparationNotice: 'CEFR, mastery, retention, skill performance, IELTS, XP, streak and readiness are measured separately. XP is never converted into CEFR or IELTS.',
    charts,
    skillOverview: buildSkillOverview(inRange),
    commonMistakes: commonMistakes(inRange),
    strongAreas: strongAreas(inRange),
    weakAreas: weakSpots.map(spot => `${spot.skill}: ${spot.conceptId}`),
    weakSpots,
  }
}

function weeklyActivityChart(events: LearningEvent[], start: Date, end: Date): AccessibleChart {
  const byDate = dayBuckets(start, end)
  for (const event of events) {
    const key = event.occurredAt.slice(0, 10)
    byDate.set(key, (byDate.get(key) ?? 0) + Math.round((event.durationSeconds ?? 0) / 60))
  }
  const rows = [...byDate.entries()].map(([date, minutes]) => [date, minutes])
  const total = rows.reduce((sum, row) => sum + Number(row[1]), 0)
  return {
    id: 'weekly-study-activity',
    title: 'Weekly study activity',
    dateRange: { from: start.toISOString().slice(0, 10), to: end.toISOString().slice(0, 10) },
    xAxisLabel: 'Study date',
    yAxisLabel: 'Active minutes',
    yDomain: [0, Math.max(60, ...rows.map(row => Number(row[1])))],
    series: [{ label: 'Active minutes', data: rows.map(([date, value]) => ({ date: String(date), value: Number(value) })) }],
    summary: total ? `You studied ${total} active minute(s) in this range.` : 'No active study time recorded in this range.',
    emptyState: 'No study events yet. Complete a lesson or practice session to populate this chart.',
    table: { columns: ['Date', 'Active minutes'], rows },
  }
}

function moduleScoreChart(events: LearningEvent[], start: Date, end: Date, eventType: string, title: string, yAxisLabel: string): AccessibleChart {
  const relevant = events.filter(event => event.eventType === eventType && typeof event.score === 'number')
  const rows = relevant.map(event => [event.occurredAt.slice(0, 10), event.sourceId, event.score ?? 0])
  return {
    id: title.toLowerCase().replaceAll(' ', '-'),
    title,
    dateRange: { from: start.toISOString().slice(0, 10), to: end.toISOString().slice(0, 10) },
    xAxisLabel: 'Attempt date',
    yAxisLabel,
    yDomain: [0, 100],
    series: [{ label: yAxisLabel, data: relevant.map(event => ({ date: event.occurredAt.slice(0, 10), value: event.score ?? 0 })) }],
    summary: relevant.length ? `${title}: ${relevant.length} scored event(s), latest ${Math.round(relevant.at(-1)?.score ?? 0)}%.` : `No ${title.toLowerCase()} evidence yet.`,
    emptyState: `Complete ${title.toLowerCase()} practice to see this trend.`,
    table: { columns: ['Date', 'Source', 'Score'], rows },
  }
}

function criterionChart(events: LearningEvent[], start: Date, end: Date, eventTypes: string[], title: string): AccessibleChart {
  const relevant = events.filter(event => eventTypes.includes(event.eventType) && typeof event.score === 'number')
  return {
    id: title.toLowerCase().replaceAll(' ', '-'),
    title,
    dateRange: { from: start.toISOString().slice(0, 10), to: end.toISOString().slice(0, 10) },
    xAxisLabel: 'Assessment date',
    yAxisLabel: 'Practice estimate percent',
    yDomain: [0, 100],
    series: [{ label: 'Practice estimate', data: relevant.map(event => ({ date: event.occurredAt.slice(0, 10), value: event.score ?? 0 })) }],
    summary: relevant.length ? `${title}: latest practice estimate ${Math.round(relevant.at(-1)?.score ?? 0)}%.` : `No ${title.toLowerCase()} evidence yet.`,
    emptyState: `Submit a ${title.toLowerCase().includes('writing') ? 'Writing Coach' : 'Speaking Studio'} assessment to see trends.`,
    table: { columns: ['Date', 'Task', 'Estimate'], rows: relevant.map(event => [event.occurredAt.slice(0, 10), event.sourceId, event.score ?? 0]) },
  }
}

function buildSkillOverview(events: LearningEvent[]) {
  const metrics: Array<{ eventType: string; metric: MetricFamily; label: string }> = [
    { eventType: 'GRAMMAR_ATTEMPT', metric: 'grammar_concept_mastery', label: 'Grammar concept mastery' },
    { eventType: 'VOCABULARY_REVIEW', metric: 'vocabulary_retention', label: 'Vocabulary retention' },
    { eventType: 'READING_ATTEMPT', metric: 'reading_performance', label: 'Reading performance' },
    { eventType: 'LISTENING_ATTEMPT', metric: 'listening_performance', label: 'Listening performance' },
    { eventType: 'WRITING_ASSESSMENT', metric: 'writing_practice_estimate', label: 'Writing practice estimate' },
    { eventType: 'SPEAKING_ASSESSMENT', metric: 'speaking_practice_estimate', label: 'Speaking practice estimate' },
    { eventType: 'IELTS_TEST', metric: 'ielts_section_estimate', label: 'IELTS section estimate' },
  ]
  return metrics.map(item => {
    const scores = events.filter(event => event.eventType === item.eventType && typeof event.score === 'number').map(event => event.score!)
    const value = scores.length ? `${Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)}%` : 'No evidence'
    return { metric: item.metric, label: item.label, value, confidence: scores.length >= 5 ? 'medium' as const : 'low' as const }
  })
}

function commonMistakes(events: LearningEvent[]) {
  const counts = new Map<string, { count: number; latestAt: string }>()
  for (const event of events) {
    const category = typeof event.metadata.errorCategory === 'string' ? event.metadata.errorCategory : undefined
    if (!category) continue
    const current = counts.get(category) ?? { count: 0, latestAt: event.occurredAt }
    current.count += 1
    current.latestAt = event.occurredAt > current.latestAt ? event.occurredAt : current.latestAt
    counts.set(category, current)
  }
  return [...counts.entries()].map(([label, value]) => ({ label, ...value })).sort((a, b) => b.count - a.count)
}

function strongAreas(events: LearningEvent[]) {
  return events.filter(event => (event.score ?? 0) >= 85).slice(-4).map(event => `${event.module.toLowerCase()}: ${event.sourceId}`)
}

function dayBuckets(start: Date, end: Date) {
  const buckets = new Map<string, number>()
  for (let cursor = new Date(start); cursor <= end; cursor = new Date(cursor.getTime() + 24 * 60 * 60 * 1000)) {
    buckets.set(cursor.toISOString().slice(0, 10), 0)
  }
  return buckets
}
