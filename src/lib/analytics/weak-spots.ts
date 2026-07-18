import crypto from 'crypto'
import type { LearningEvent, WeakSpot } from './types'

export const MIN_WEAK_SPOT_EVIDENCE = 3

export function detectWeakSpots(events: LearningEvent[], userId: string, minEvidence = MIN_WEAK_SPOT_EVIDENCE): WeakSpot[] {
  const grouped = new Map<string, LearningEvent[]>()
  for (const event of events) {
    for (const tag of [...event.skillTags, ...event.conceptTags]) {
      const key = `${event.module}:${tag}`
      grouped.set(key, [...(grouped.get(key) ?? []), event])
    }
  }

  const spots: WeakSpot[] = []
  for (const [key, evidence] of grouped.entries()) {
    if (evidence.length < minEvidence) continue
    const scored = evidence.filter(event => typeof event.score === 'number')
    if (scored.length < minEvidence) continue
    const recent = scored.slice(-Math.min(4, scored.length))
    const early = scored.slice(0, Math.max(1, scored.length - recent.length))
    const recentAverage = average(recent.map(event => event.score!))
    const earlyAverage = average(early.map(event => event.score!))
    const repeatedErrors = findRepeatedErrorPatterns(evidence)
    const regression = recentAverage + 8 < earlyAverage
    const weakPerformance = recentAverage < 70
    const reviewFailures = evidence.filter(event => event.eventType === 'VOCABULARY_REVIEW' && (event.score ?? 100) < 70).length

    if (!weakPerformance && !regression && repeatedErrors.length === 0 && reviewFailures === 0) continue

    const [module, tag] = key.split(':')
    const reasons = [
      weakPerformance ? `Recent ${tag} average is ${Math.round(recentAverage)}%.` : null,
      regression ? `Performance declined from ${Math.round(earlyAverage)}% to ${Math.round(recentAverage)}%.` : null,
      repeatedErrors.length ? `Repeated pattern: ${repeatedErrors.join(', ')}.` : null,
      reviewFailures ? `${reviewFailures} review failure(s) found.` : null,
    ].filter((reason): reason is string => Boolean(reason))

    spots.push({
      id: crypto.createHash('sha1').update(`${userId}:${key}`).digest('hex'),
      userId,
      skill: module.toLowerCase(),
      conceptId: tag,
      severity: recentAverage < 55 || regression ? 'high' : recentAverage < 70 ? 'medium' : 'low',
      confidence: evidence.length >= 8 ? 'high' : evidence.length >= 5 ? 'medium' : 'low',
      evidenceCount: evidence.length,
      recentTrend: regression ? 'declining' : recentAverage > earlyAverage + 8 ? 'improving' : 'stable',
      reasons,
      recommendedActions: actionsFor(module, tag),
      relatedLessons: [{ id: lessonIdFor(tag), title: titleFor(tag), href: `/academy/lesson/${lessonIdFor(tag)}` }],
      sourceEventIds: evidence.map(event => event.id),
    })
  }

  return spots.sort((a, b) => severityWeight(b.severity) - severityWeight(a.severity))
}

function average(values: number[]) {
  if (!values.length) return 0
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function findRepeatedErrorPatterns(events: LearningEvent[]) {
  const counts = new Map<string, number>()
  for (const event of events) {
    const errorCategory = typeof event.metadata.errorCategory === 'string' ? event.metadata.errorCategory : undefined
    const questionType = typeof event.metadata.questionType === 'string' ? event.metadata.questionType : undefined
    for (const value of [errorCategory, questionType].filter(Boolean) as string[]) {
      counts.set(value, (counts.get(value) ?? 0) + 1)
    }
  }
  return [...counts.entries()].filter(([, count]) => count >= 2).map(([label]) => label)
}

function actionsFor(module: string, tag: string) {
  if (module === 'VOCABULARY') return ['Review failed cards today.', 'Create one example sentence for each high-value word.']
  if (module === 'WRITING') return ['Rewrite one paragraph using the target criterion.', 'Compare your revision with the Writing Coach feedback.']
  if (module === 'SPEAKING') return ['Record a one-minute answer and check repeated phrases.', 'Practise intelligibility without changing your accent.']
  return [`Complete a focused ${tag} drill.`, 'Review the related lesson before the next timed attempt.']
}

function lessonIdFor(tag: string) {
  if (tag.includes('article')) return 'a1-05-articles'
  if (tag.includes('coherence')) return 'b2-21-discourse-markers'
  return 'b1-21-discourse-markers'
}

function titleFor(tag: string) {
  if (tag.includes('article')) return 'Articles: a, an and the'
  if (tag.includes('coherence')) return 'Discourse markers'
  return `Review ${tag.replaceAll('_', ' ')}`
}

function severityWeight(severity: WeakSpot['severity']) {
  return severity === 'high' ? 3 : severity === 'medium' ? 2 : 1
}
