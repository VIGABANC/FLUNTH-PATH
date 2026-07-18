import { randomUUID } from 'crypto'
import prisma from '@/lib/prisma'
import type { IeltsAttemptResponse, IeltsMockResult, IeltsTestType } from './types'
import type { IeltsMockVersion } from './types'

export type StoredIeltsAttempt = {
  id: string
  userId: string
  mockSlug: string
  testType: IeltsTestType
  mode: 'practice' | 'section' | 'full_mock'
  lockedExamMode: boolean
  startedAt: string
  expiresAt: string
  lastAutosavedAt?: string
  submittedAt?: string
  status: 'in_progress' | 'submitted' | 'expired_submitted'
  responses: IeltsAttemptResponse[]
  flaggedQuestionIds: string[]
  networkEvents: Array<{ at: string; type: string; detail?: string }>
  clientState?: unknown
  result?: IeltsMockResult
}

const attempts = new Map<string, StoredIeltsAttempt>()

export function createAttempt(options: {
  userId: string
  mockSlug: string
  testType: IeltsTestType
  durationMinutes: number
  mode: 'practice' | 'section' | 'full_mock'
  lockedExamMode: boolean
}) {
  const now = Date.now()
  const attempt: StoredIeltsAttempt = {
    id: randomUUID(),
    userId: options.userId,
    mockSlug: options.mockSlug,
    testType: options.testType,
    mode: options.mode,
    lockedExamMode: options.lockedExamMode,
    startedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + options.durationMinutes * 60 * 1000).toISOString(),
    status: 'in_progress',
    responses: [],
    flaggedQuestionIds: [],
    networkEvents: [],
  }
  attempts.set(attempt.id, attempt)
  return attempt
}

export function getAttempt(id: string) {
  return attempts.get(id)
}

export function autosaveAttempt(id: string, patch: {
  responses?: IeltsAttemptResponse[]
  flaggedQuestionIds?: string[]
  networkEvent?: { type: string; detail?: string }
  clientState?: unknown
}) {
  const attempt = attempts.get(id)
  if (!attempt) return null
  if (attempt.status !== 'in_progress') return attempt
  if (patch.responses) {
    const next = new Map(attempt.responses.map(response => [response.questionId, response]))
    for (const response of patch.responses) next.set(response.questionId, response)
    attempt.responses = [...next.values()]
  }
  if (patch.flaggedQuestionIds) attempt.flaggedQuestionIds = patch.flaggedQuestionIds
  if (patch.networkEvent) {
    attempt.networkEvents.push({ at: new Date().toISOString(), ...patch.networkEvent })
  }
  if (patch.clientState !== undefined) attempt.clientState = patch.clientState
  attempt.lastAutosavedAt = new Date().toISOString()
  attempts.set(id, attempt)
  return attempt
}

export function submitAttempt(id: string, result: IeltsMockResult, expired = false) {
  const attempt = attempts.get(id)
  if (!attempt) return null
  if (attempt.status !== 'in_progress') return attempt
  attempt.status = expired ? 'expired_submitted' : 'submitted'
  attempt.submittedAt = new Date().toISOString()
  attempt.result = result
  attempts.set(id, attempt)
  return attempt
}

export function listResults(testType?: IeltsTestType) {
  return [...attempts.values()]
    .filter(attempt => attempt.result && (!testType || attempt.testType === testType))
    .sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt)))
}

function mergeResponses(current: IeltsAttemptResponse[], incoming?: IeltsAttemptResponse[]) {
  if (!incoming) return current
  const next = new Map(current.map(response => [response.questionId, response]))
  for (const response of incoming) next.set(response.questionId, response)
  return [...next.values()]
}

function stateFromRecord(record: {
  id: string
  userId: string
  answers: unknown
  scores: unknown
  completed: boolean
  startedAt: Date
  completedAt: Date | null
}): StoredIeltsAttempt {
  const stored = (record.answers && typeof record.answers === 'object' ? record.answers : {}) as Partial<StoredIeltsAttempt>
  const result = (record.scores && typeof record.scores === 'object' ? record.scores : stored.result) as IeltsMockResult | undefined
  return {
    id: record.id,
    userId: record.userId,
    mockSlug: stored.mockSlug ?? '',
    testType: stored.testType ?? 'ACADEMIC',
    mode: stored.mode ?? 'full_mock',
    lockedExamMode: stored.lockedExamMode ?? false,
    startedAt: stored.startedAt ?? record.startedAt.toISOString(),
    expiresAt: stored.expiresAt ?? record.startedAt.toISOString(),
    lastAutosavedAt: stored.lastAutosavedAt,
    submittedAt: stored.submittedAt ?? record.completedAt?.toISOString(),
    status: stored.status ?? (record.completed ? 'submitted' : 'in_progress'),
    responses: stored.responses ?? [],
    flaggedQuestionIds: stored.flaggedQuestionIds ?? [],
    networkEvents: stored.networkEvents ?? [],
    clientState: stored.clientState,
    result,
  }
}

async function findOrCreateMockTest(mock: IeltsMockVersion) {
  const existing = await prisma.ieltsMockTest.findFirst({
    where: {
      title: mock.title,
    },
    orderBy: { createdAt: 'desc' },
  })
  if (existing) return existing

  return prisma.ieltsMockTest.create({
    data: {
      title: mock.title,
      description: `${mock.title} is an original FluentPath IELTS practice mock (${mock.slug} v${mock.version}).`,
      difficulty: 'B2',
      sections: {
        slug: mock.slug,
        version: mock.version,
        testType: mock.testType,
        rightsStatus: mock.rightsStatus,
        sections: mock.sections.map(section => ({
          id: section.id,
          skill: section.skill,
          durationMinutes: section.durationMinutes,
        })),
      } as any,
    },
  })
}

export async function createPersistedAttempt(options: {
  userId: string
  mock: IeltsMockVersion
  durationMinutes: number
  mode: 'practice' | 'section' | 'full_mock'
  lockedExamMode: boolean
}) {
  const mockTest = await findOrCreateMockTest(options.mock)
  const now = Date.now()
  const id = randomUUID()
  const attempt: StoredIeltsAttempt = {
    id,
    userId: options.userId,
    mockSlug: options.mock.slug,
    testType: options.mock.testType,
    mode: options.mode,
    lockedExamMode: options.lockedExamMode,
    startedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + options.durationMinutes * 60 * 1000).toISOString(),
    status: 'in_progress',
    responses: [],
    flaggedQuestionIds: [],
    networkEvents: [],
  }

  const record = await prisma.ieltsMockAttempt.create({
    data: {
      id,
      userId: options.userId,
      mockTestId: mockTest.id,
      answers: attempt as any,
      completed: false,
      startedAt: new Date(attempt.startedAt),
    },
  })
  return stateFromRecord(record)
}

export async function findActivePersistedAttempt(options: {
  userId: string
  mockSlug: string
  mode: 'practice' | 'section' | 'full_mock'
  lockedExamMode: boolean
}) {
  const records = await prisma.ieltsMockAttempt.findMany({
    where: {
      userId: options.userId,
      completed: false,
    },
    orderBy: { startedAt: 'desc' },
    take: 10,
  })
  const now = Date.now()
  for (const record of records) {
    const attempt = stateFromRecord(record)
    if (
      attempt.mockSlug === options.mockSlug &&
      attempt.mode === options.mode &&
      attempt.lockedExamMode === options.lockedExamMode &&
      attempt.status === 'in_progress' &&
      new Date(attempt.expiresAt).getTime() > now
    ) {
      return attempt
    }
  }
  return null
}

export async function getPersistedAttempt(id: string, userId: string) {
  const record = await prisma.ieltsMockAttempt.findFirst({
    where: { id, userId },
  })
  return record ? stateFromRecord(record) : null
}

export async function autosavePersistedAttempt(id: string, userId: string, patch: {
  responses?: IeltsAttemptResponse[]
  flaggedQuestionIds?: string[]
  networkEvent?: { type: string; detail?: string }
  clientState?: unknown
}) {
  const current = await getPersistedAttempt(id, userId)
  if (!current) return null
  if (current.status !== 'in_progress') return current

  const next: StoredIeltsAttempt = {
    ...current,
    responses: mergeResponses(current.responses, patch.responses),
    flaggedQuestionIds: patch.flaggedQuestionIds ?? current.flaggedQuestionIds,
    networkEvents: patch.networkEvent
      ? [...current.networkEvents, { at: new Date().toISOString(), ...patch.networkEvent }]
      : current.networkEvents,
    clientState: patch.clientState !== undefined ? patch.clientState : current.clientState,
    lastAutosavedAt: new Date().toISOString(),
  }

  const record = await prisma.ieltsMockAttempt.update({
    where: { id: current.id },
    data: { answers: next as any },
  })
  return stateFromRecord(record)
}

export async function submitPersistedAttempt(id: string, userId: string, result: IeltsMockResult, expired = false) {
  const current = await getPersistedAttempt(id, userId)
  if (!current) return null
  if (current.status !== 'in_progress') return current

  const submittedAt = new Date().toISOString()
  const next: StoredIeltsAttempt = {
    ...current,
    status: expired ? 'expired_submitted' : 'submitted',
    submittedAt,
    result,
  }
  const record = await prisma.ieltsMockAttempt.update({
    where: { id: current.id },
    data: {
      answers: next as any,
      scores: result as any,
      bandScore: result.overallBandEstimate,
      completed: true,
      completedAt: new Date(submittedAt),
    },
  })
  return stateFromRecord(record)
}

export async function listPersistedResults(userId: string, testType?: IeltsTestType) {
  const records = await prisma.ieltsMockAttempt.findMany({
    where: { userId, completed: true },
    orderBy: { completedAt: 'desc' },
  })
  return records
    .map(stateFromRecord)
    .filter(attempt => attempt.result && (!testType || attempt.testType === testType))
}
