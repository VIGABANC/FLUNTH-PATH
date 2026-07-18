import crypto from 'crypto'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { type AdminActor, requirePermission } from './phase10-policy'

export const AiFeatureSchema = z.enum([
  'TUTOR',
  'TRANSLATION',
  'WORD_ANALYSIS',
  'GRAMMAR_FEEDBACK',
  'WRITING_ASSESSMENT',
  'SPEECH_TO_TEXT',
  'SPEAKING_ASSESSMENT',
  'TEXT_TO_SPEECH',
  'FALLBACK',
])
export type AiFeature = z.infer<typeof AiFeatureSchema>

export type AiModelAliasRecord = {
  id: string
  feature: AiFeature
  alias: string
  provider: string
  modelId: string
  timeoutMs: number
  maxOutputTokens: number
  temperature: number
  dailyLimit: number
  userLimit: number
  fallbackAlias?: string
  rolloutPercentage: number
  enabled: boolean
  status: 'DRAFT' | 'STAGED' | 'ACTIVE' | 'ROLLED_BACK' | 'RETIRED'
  createdBy: string
  updatedAt: string
}

export type AiPromptOpsRecord = {
  id: string
  feature: AiFeature
  name: string
  activeVersion: number
  versions: Array<{
    version: number
    schemaVersion: string
    status: 'DRAFT' | 'STAGED' | 'ACTIVE' | 'ROLLED_BACK' | 'RETIRED'
    rolloutPercentage: number
    privatePromptRedacted: true
    structuredOutputSchema: Record<string, unknown>
    testResults: Record<string, unknown>
    createdBy: string
  }>
}

const APPROVED_MODELS: Record<string, Set<string>> = {
  google: new Set(['gemini-1.5-flash', 'gemini-1.5-pro']),
  openai: new Set(['gpt-4.1-mini', 'gpt-4.1']),
  local: new Set(['local-fallback']),
}

const aliases = new Map<string, AiModelAliasRecord>()
const prompts = new Map<string, AiPromptOpsRecord>()
const metrics = new Map<string, { requestCount: number; failureCount: number; invalidSchemaCount: number; averageLatencyMs: number; cost: number }>()

export const AiAliasPayloadSchema = z.object({
  feature: AiFeatureSchema,
  alias: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
  provider: z.enum(['google', 'openai', 'local']),
  modelId: z.string().min(2).max(120),
  timeoutMs: z.number().int().min(1000).max(60000),
  maxOutputTokens: z.number().int().min(64).max(8192),
  temperature: z.number().min(0).max(1),
  dailyLimit: z.number().int().min(1).max(100000),
  userLimit: z.number().int().min(1).max(10000),
  fallbackAlias: z.string().optional(),
  rolloutPercentage: z.number().int().min(0).max(100),
  enabled: z.boolean(),
  confirmation: z.literal('CONFIRM_AI_OPS_CHANGE'),
})

export const PromptVersionPayloadSchema = z.object({
  feature: AiFeatureSchema,
  name: z.string().min(2).max(120),
  privatePrompt: z.string().min(20).max(20000),
  schemaVersion: z.string().min(1).max(40),
  structuredOutputSchema: z.record(z.string(), z.unknown()),
  rolloutPercentage: z.number().int().min(0).max(100).default(0),
  testResults: z.record(z.string(), z.unknown()).default({}),
  confirmation: z.literal('CONFIRM_PROMPT_VERSION'),
})

export function upsertAiModelAlias(actor: AdminActor, payload: unknown) {
  requirePermission(actor, 'ai_ops.manage')
  const parsed = AiAliasPayloadSchema.parse(payload)
  if (!APPROVED_MODELS[parsed.provider]?.has(parsed.modelId)) {
    throw new Error('Model ID is not in the server-approved allowlist.')
  }
  if (parsed.fallbackAlias && ![...aliases.values()].some(alias => alias.alias === parsed.fallbackAlias)) {
    throw new Error('Fallback alias must already exist.')
  }
  const existing = [...aliases.values()].find(alias => alias.feature === parsed.feature && alias.alias === parsed.alias)
  const record: AiModelAliasRecord = {
    id: existing?.id ?? crypto.randomUUID(),
    feature: parsed.feature,
    alias: parsed.alias,
    provider: parsed.provider,
    modelId: parsed.modelId,
    timeoutMs: parsed.timeoutMs,
    maxOutputTokens: parsed.maxOutputTokens,
    temperature: parsed.temperature,
    dailyLimit: parsed.dailyLimit,
    userLimit: parsed.userLimit,
    fallbackAlias: parsed.fallbackAlias,
    rolloutPercentage: parsed.rolloutPercentage,
    enabled: parsed.enabled,
    status: parsed.enabled ? 'ACTIVE' : 'STAGED',
    createdBy: existing?.createdBy ?? actor.id,
    updatedAt: new Date().toISOString(),
  }
  aliases.set(record.id, record)
  return publicAlias(record)
}

export async function upsertAiModelAliasDurable(actor: AdminActor, payload: unknown) {
  const alias = upsertAiModelAlias(actor, payload)
  const record = aliases.get(alias.id)
  if (record) await persistAlias(record).catch(() => undefined)
  return alias
}

export function createPromptVersion(actor: AdminActor, payload: unknown) {
  requirePermission(actor, 'ai_ops.manage')
  const parsed = PromptVersionPayloadSchema.parse(payload)
  const key = `${parsed.feature}:${parsed.name}`
  const existing = prompts.get(key)
  const version = (existing?.versions.at(-1)?.version ?? 0) + 1
  const record: AiPromptOpsRecord = existing ?? {
    id: crypto.randomUUID(),
    feature: parsed.feature,
    name: parsed.name,
    activeVersion: 0,
    versions: [],
  }
  record.versions.push({
    version,
    schemaVersion: parsed.schemaVersion,
    status: parsed.rolloutPercentage > 0 ? 'STAGED' : 'DRAFT',
    rolloutPercentage: parsed.rolloutPercentage,
    privatePromptRedacted: true,
    structuredOutputSchema: parsed.structuredOutputSchema,
    testResults: parsed.testResults,
    createdBy: actor.id,
  })
  prompts.set(key, record)
  return record
}

export async function createPromptVersionDurable(actor: AdminActor, payload: unknown) {
  const parsed = PromptVersionPayloadSchema.parse(payload)
  const prompt = createPromptVersion(actor, parsed)
  await persistPrompt(actor, prompt, parsed.privatePrompt).catch(() => undefined)
  return prompt
}

export function activatePromptVersion(actor: AdminActor, feature: AiFeature, name: string, version: number, confirmation: string) {
  requirePermission(actor, 'ai_ops.manage')
  if (confirmation !== 'CONFIRM_PROMPT_ROLLOUT') throw new Error('Prompt rollout confirmation is required.')
  const record = prompts.get(`${feature}:${name}`)
  const target = record?.versions.find(candidate => candidate.version === version)
  if (!record || !target) throw new Error('Prompt version not found.')
  for (const candidate of record.versions) {
    if (candidate.status === 'ACTIVE') candidate.status = 'RETIRED'
  }
  target.status = 'ACTIVE'
  target.rolloutPercentage = 100
  record.activeVersion = target.version
  return record
}

export async function activatePromptVersionDurable(actor: AdminActor, feature: AiFeature, name: string, version: number, confirmation: string) {
  await hydratePrompt(feature, name).catch(() => undefined)
  const prompt = activatePromptVersion(actor, feature, name, version, confirmation)
  await persistPrompt(actor, prompt).catch(() => undefined)
  return prompt
}

export function resolveModelAlias(feature: AiFeature, alias: string) {
  const record = [...aliases.values()].find(candidate => candidate.feature === feature && candidate.alias === alias && candidate.enabled && candidate.status === 'ACTIVE')
  if (!record) throw new Error('Approved model alias is not available for this feature.')
  return record
}

export function recordAiOpsMetric(feature: AiFeature, alias: string, input: { success: boolean; invalidSchema?: boolean; latencyMs: number; cost: number }) {
  const key = `${feature}:${alias}`
  const current = metrics.get(key) ?? { requestCount: 0, failureCount: 0, invalidSchemaCount: 0, averageLatencyMs: 0, cost: 0 }
  current.requestCount += 1
  current.failureCount += input.success ? 0 : 1
  current.invalidSchemaCount += input.invalidSchema ? 1 : 0
  current.averageLatencyMs = Math.round(((current.averageLatencyMs * (current.requestCount - 1)) + input.latencyMs) / current.requestCount)
  current.cost = Number((current.cost + input.cost).toFixed(6))
  metrics.set(key, current)
  return current
}

export function listAiOps(actor: AdminActor) {
  requirePermission(actor, 'ai_ops.read')
  return {
    aliases: [...aliases.values()].map(publicAlias),
    prompts: [...prompts.values()],
    metrics: [...metrics.entries()].map(([key, value]) => {
      const [feature, alias] = key.split(':')
      const failureRate = value.requestCount ? value.failureCount / value.requestCount : 0
      const invalidSchemaRate = value.requestCount ? value.invalidSchemaCount / value.requestCount : 0
      return { feature, alias, ...value, failureRate, invalidSchemaRate, budgetAlert: value.cost > 25 }
    }),
  }
}

export async function listAiOpsDurable(actor: AdminActor) {
  requirePermission(actor, 'ai_ops.read')
  await Promise.all([
    hydrateAliases().catch(() => undefined),
    hydratePrompts().catch(() => undefined),
    hydrateMetrics().catch(() => undefined),
  ])
  return listAiOps(actor)
}

export function clearAiOpsForTests() {
  aliases.clear()
  prompts.clear()
  metrics.clear()
}

function publicAlias(record: AiModelAliasRecord) {
  return {
    id: record.id,
    feature: record.feature,
    alias: record.alias,
    provider: record.provider,
    timeoutMs: record.timeoutMs,
    maxOutputTokens: record.maxOutputTokens,
    temperature: record.temperature,
    dailyLimit: record.dailyLimit,
    userLimit: record.userLimit,
    fallbackAlias: record.fallbackAlias,
    rolloutPercentage: record.rolloutPercentage,
    enabled: record.enabled,
    status: record.status,
    updatedAt: record.updatedAt,
  }
}

type Phase10AiOpsClient = {
  aiModelAlias?: {
    upsert: (args: unknown) => Promise<unknown>
    findMany: (args?: unknown) => Promise<StoredAlias[]>
  }
  aiPromptTemplate?: {
    upsert: (args: unknown) => Promise<unknown>
    findMany: (args?: unknown) => Promise<StoredPromptTemplate[]>
    findUnique: (args: unknown) => Promise<StoredPromptTemplate | null>
  }
  aiPromptVersionRecord?: {
    deleteMany: (args: unknown) => Promise<unknown>
    createMany: (args: unknown) => Promise<unknown>
  }
  aiOpsMetric?: {
    findMany: (args?: unknown) => Promise<StoredMetric[]>
  }
}

type StoredAlias = Omit<AiModelAliasRecord, 'updatedAt'> & { updatedAt: Date | string }

type StoredPromptTemplate = {
  id: string
  feature: AiFeature
  name: string
  status: AiPromptOpsRecord['versions'][number]['status']
  createdBy: string
  versions?: Array<{
    version: number
    schemaVersion: string
    structuredOutputSchema: unknown
    status: AiPromptOpsRecord['versions'][number]['status']
    rolloutPercentage: number
    testResults: unknown
    createdBy: string
  }>
}

type StoredMetric = {
  feature: AiFeature
  alias: string
  requestCount: number
  failureCount: number
  invalidSchemaCount: number
  averageLatencyMs: number
  cost: number
}

function phase10AiOpsClient() {
  return prisma as unknown as Phase10AiOpsClient
}

async function persistAlias(record: AiModelAliasRecord) {
  const client = phase10AiOpsClient()
  if (!client.aiModelAlias) return
  await client.aiModelAlias.upsert({
    where: { feature_alias: { feature: record.feature, alias: record.alias } },
    create: {
      id: record.id,
      feature: record.feature,
      alias: record.alias,
      provider: record.provider,
      modelId: record.modelId,
      timeoutMs: record.timeoutMs,
      maxOutputTokens: record.maxOutputTokens,
      temperature: record.temperature,
      dailyLimit: record.dailyLimit,
      userLimit: record.userLimit,
      fallbackAlias: record.fallbackAlias,
      rolloutPercentage: record.rolloutPercentage,
      enabled: record.enabled,
      status: record.status,
      createdBy: record.createdBy,
    },
    update: {
      provider: record.provider,
      modelId: record.modelId,
      timeoutMs: record.timeoutMs,
      maxOutputTokens: record.maxOutputTokens,
      temperature: record.temperature,
      dailyLimit: record.dailyLimit,
      userLimit: record.userLimit,
      fallbackAlias: record.fallbackAlias,
      rolloutPercentage: record.rolloutPercentage,
      enabled: record.enabled,
      status: record.status,
    },
  })
}

async function persistPrompt(actor: AdminActor, record: AiPromptOpsRecord, privatePrompt = 'Stored prompt body retained from previous version.') {
  const client = phase10AiOpsClient()
  if (!client.aiPromptTemplate || !client.aiPromptVersionRecord) return
  await client.aiPromptTemplate.upsert({
    where: { feature_name: { feature: record.feature, name: record.name } },
    create: {
      id: record.id,
      feature: record.feature,
      name: record.name,
      status: activePromptStatus(record),
      createdBy: actor.id,
    },
    update: { status: activePromptStatus(record) },
  })
  await client.aiPromptVersionRecord.deleteMany({ where: { templateId: record.id } })
  if (record.versions.length) {
    await client.aiPromptVersionRecord.createMany({
      data: record.versions.map(version => ({
        templateId: record.id,
        version: version.version,
        privatePrompt,
        schemaVersion: version.schemaVersion,
        structuredOutputSchema: version.structuredOutputSchema,
        modelCompatibility: [],
        status: version.status,
        rolloutPercentage: version.rolloutPercentage,
        testResults: version.testResults,
        createdBy: version.createdBy,
      })),
    })
  }
}

async function hydrateAliases() {
  const client = phase10AiOpsClient()
  if (!client.aiModelAlias) return
  const rows = await client.aiModelAlias.findMany()
  for (const row of rows) {
    aliases.set(row.id, {
      ...row,
      updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
    })
  }
}

async function hydratePrompts() {
  const client = phase10AiOpsClient()
  if (!client.aiPromptTemplate) return
  const rows = await client.aiPromptTemplate.findMany({ include: { versions: { orderBy: { version: 'asc' } } } })
  for (const row of rows) setPromptFromStored(row)
}

async function hydratePrompt(feature: AiFeature, name: string) {
  const client = phase10AiOpsClient()
  if (!client.aiPromptTemplate) return
  const row = await client.aiPromptTemplate.findUnique({
    where: { feature_name: { feature, name } },
    include: { versions: { orderBy: { version: 'asc' } } },
  })
  if (row) setPromptFromStored(row)
}

async function hydrateMetrics() {
  const client = phase10AiOpsClient()
  if (!client.aiOpsMetric) return
  const rows = await client.aiOpsMetric.findMany({ take: 500, orderBy: { createdAt: 'desc' } })
  for (const row of rows) {
    metrics.set(`${row.feature}:${row.alias}`, {
      requestCount: row.requestCount,
      failureCount: row.failureCount,
      invalidSchemaCount: row.invalidSchemaCount,
      averageLatencyMs: row.averageLatencyMs,
      cost: row.cost,
    })
  }
}

function setPromptFromStored(row: StoredPromptTemplate) {
  const versions = row.versions ?? []
  prompts.set(`${row.feature}:${row.name}`, {
    id: row.id,
    feature: row.feature,
    name: row.name,
    activeVersion: versions.find(version => version.status === 'ACTIVE')?.version ?? 0,
    versions: versions.map(version => ({
      version: version.version,
      schemaVersion: version.schemaVersion,
      status: version.status,
      rolloutPercentage: version.rolloutPercentage,
      privatePromptRedacted: true,
      structuredOutputSchema: typeof version.structuredOutputSchema === 'object' && version.structuredOutputSchema ? version.structuredOutputSchema as Record<string, unknown> : {},
      testResults: typeof version.testResults === 'object' && version.testResults ? version.testResults as Record<string, unknown> : {},
      createdBy: version.createdBy,
    })),
  })
}

function activePromptStatus(record: AiPromptOpsRecord) {
  return record.versions.find(version => version.status === 'ACTIVE')?.status ?? record.versions.at(-1)?.status ?? 'DRAFT'
}
