import crypto from 'crypto'
import { LearningEventSchema, type LearningEvent } from './types'

export const MAX_ACTIVE_EVENT_SECONDS = 45 * 60
export const IDLE_CUTOFF_SECONDS = 5 * 60

const eventStore = new Map<string, LearningEvent>()

type IdempotentLearningEventInput = Omit<LearningEvent, 'id' | 'idempotencyKey'> & {
  idempotencyKey?: string
}

export function buildIdempotencyKey(event: IdempotentLearningEventInput) {
  if (event.idempotencyKey) return event.idempotencyKey
  return crypto.createHash('sha256')
    .update([
      event.userId,
      event.eventType,
      event.module,
      event.sourceId,
      event.sourceVersion,
      event.occurredAt,
      JSON.stringify(event.metadata ?? {}),
    ].join('|'))
    .digest('hex')
}

export function filterIdleDuration(durationSeconds?: number) {
  if (durationSeconds === undefined) return undefined
  if (durationSeconds <= 0) return 0
  if (durationSeconds > MAX_ACTIVE_EVENT_SECONDS) return IDLE_CUTOFF_SECONDS
  return durationSeconds
}

export function ingestLearningEvent(raw: unknown, serverUserId: string) {
  const parsed = LearningEventSchema.parse({ ...(raw as object), userId: serverUserId })
  const idempotencyKey = buildIdempotencyKey(parsed)
  const existing = eventStore.get(idempotencyKey)
  if (existing) return { event: existing, created: false }

  const event: LearningEvent = {
    ...parsed,
    userId: serverUserId,
    id: crypto.randomUUID(),
    idempotencyKey,
    durationSeconds: filterIdleDuration(parsed.durationSeconds),
    metadata: redactMetadata(parsed.metadata),
  }
  eventStore.set(idempotencyKey, event)
  return { event, created: true }
}

export function listLearningEvents(userId: string) {
  return [...eventStore.values()]
    .filter(event => event.userId === userId)
    .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))
}

export function importPersistedLearningEvents(events: LearningEvent[]) {
  for (const event of events) {
    eventStore.set(event.idempotencyKey, event)
  }
}

export function clearLearningEventsForTests() {
  eventStore.clear()
}

export function redactMetadata(metadata: Record<string, unknown>) {
  const forbidden = new Set(['email', 'displayName', 'realName', 'recordingUrl', 'rawAudio', 'privateTranscript'])
  return Object.fromEntries(Object.entries(metadata).filter(([key]) => !forbidden.has(key)))
}

export function seedDemoEvents(userId: string) {
  if (listLearningEvents(userId).length) return
  const now = Date.now()
  const day = 24 * 60 * 60 * 1000
  const samples = [
    ['STUDY_SESSION', 'STUDY', 'daily-plan', 22, 100, ['study'], []],
    ['GRAMMAR_ATTEMPT', 'GRAMMAR', 'articles-a-an-the', 180, 58, ['grammar'], ['articles']],
    ['GRAMMAR_ATTEMPT', 'GRAMMAR', 'articles-a-an-the', 140, 62, ['grammar'], ['articles']],
    ['VOCABULARY_REVIEW', 'VOCABULARY', 'review-deck', 420, 70, ['vocabulary'], ['travel']],
    ['READING_ATTEMPT', 'READING', 'reading-question-types', 900, 54, ['reading'], ['true_false_not_given']],
    ['LISTENING_ATTEMPT', 'LISTENING', 'listening-question-types', 780, 66, ['listening'], ['note_completion']],
    ['WRITING_ASSESSMENT', 'WRITING', 'task2-public-transport', 1200, 60, ['writing'], ['coherence_cohesion']],
    ['SPEAKING_ASSESSMENT', 'SPEAKING', 'speaking-long-turn', 360, 64, ['speaking'], ['fluency_coherence']],
    ['IELTS_TEST', 'IELTS', 'academic-mock-1', 5400, 57, ['ielts'], ['reading']],
    ['ACHIEVEMENT', 'ACHIEVEMENT', 'seven-day-streak', 0, 100, ['achievement'], []],
  ] as const
  samples.forEach((sample, index) => {
    ingestLearningEvent({
      eventType: sample[0],
      module: sample[1],
      sourceId: sample[2],
      sourceVersion: 1,
      occurredAt: new Date(now - (samples.length - index) * day).toISOString(),
      durationSeconds: sample[3],
      score: sample[4],
      skillTags: sample[5],
      conceptTags: sample[6],
      metadata: { generatedDemo: true },
    }, userId)
  })
}
