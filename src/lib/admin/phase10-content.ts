import crypto from 'crypto'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import {
  AdminContentDomainSchema,
  type AdminActor,
  type AdminContentDomain,
  type EditorialStatus,
  requirePermission,
} from './phase10-policy'

export type ValidationIssue = {
  field: string
  severity: 'error' | 'warning'
  message: string
}

export type AdminContentRecord = {
  id: string
  domain: AdminContentDomain
  title: string
  slug: string
  status: EditorialStatus
  currentVersion: number
  ownerId: string
  reviewerId?: string
  scheduledAt?: string
  publishedAt?: string
  archivedAt?: string
  translationStatus: 'missing' | 'partial' | 'complete'
  accessibilityStatus: 'unknown' | 'needs_alt_text' | 'passed'
  rightsStatus: 'REFERENCE_ONLY' | 'LICENSED' | 'PUBLIC_DOMAIN' | 'PERMISSION_REQUIRED'
  duplicateFingerprint: string
  versions: Array<{
    version: number
    immutable: boolean
    status: EditorialStatus
    snapshot: Record<string, unknown>
    validation: ValidationIssue[]
    createdBy: string
    createdAt: string
  }>
  comments: Array<{ id: string; authorId: string; version: number; body: string; resolved: boolean; createdAt: string }>
}

const records = new Map<string, AdminContentRecord>()

export const ContentPayloadSchema = z.object({
  domain: AdminContentDomainSchema,
  title: z.string().min(3).max(160),
  slug: z.string().min(3).max(180).regex(/^[a-z0-9-]+$/),
  objective: z.string().min(8).max(500),
  cefrLevel: z.enum(['A1', 'A2', 'B1', 'B2']).optional(),
  body: z.string().min(1).max(10000),
  answerKey: z.unknown().optional(),
  explanation: z.string().optional(),
  source: z.object({
    title: z.string().min(2),
    publisher: z.string().min(2),
    rightsStatus: z.enum(['REFERENCE_ONLY', 'LICENSED', 'PUBLIC_DOMAIN', 'PERMISSION_REQUIRED']),
    licence: z.string().optional(),
    url: z.string().url().optional(),
  }),
  accessibility: z.object({
    altText: z.string().optional(),
    transcript: z.string().optional(),
    captions: z.boolean().optional(),
  }).default({}),
  translations: z.record(z.string(), z.enum(['missing', 'partial', 'complete'])).default({}),
})

export const TransitionSchema = z.object({
  id: z.string().min(1),
  action: z.enum(['SUBMIT_REVIEW', 'REQUEST_CHANGES', 'APPROVE', 'SCHEDULE', 'PUBLISH', 'ARCHIVE', 'ROLLBACK']),
  comment: z.string().max(1000).optional(),
  scheduleAt: z.string().datetime().optional(),
  rollbackVersion: z.number().int().positive().optional(),
  confirmation: z.string().optional(),
})

export function createDraftContent(actor: AdminActor, payload: unknown) {
  requirePermission(actor, 'content.create')
  const parsed = ContentPayloadSchema.parse(payload)
  const validation = validateContentPayload(parsed)
  const now = new Date().toISOString()
  const record: AdminContentRecord = {
    id: crypto.randomUUID(),
    domain: parsed.domain,
    title: parsed.title,
    slug: parsed.slug,
    status: 'DRAFT',
    currentVersion: 1,
    ownerId: actor.id,
    translationStatus: summarizeTranslationStatus(parsed.translations),
    accessibilityStatus: validation.some(issue => issue.field.startsWith('accessibility')) ? 'needs_alt_text' : 'passed',
    rightsStatus: parsed.source.rightsStatus,
    duplicateFingerprint: fingerprint(parsed.domain, parsed.title, parsed.body),
    versions: [{
      version: 1,
      immutable: false,
      status: 'DRAFT',
      snapshot: parsed,
      validation,
      createdBy: actor.id,
      createdAt: now,
    }],
    comments: [],
  }
  records.set(record.id, record)
  return record
}

export function editContentDraft(actor: AdminActor, id: string, payload: unknown) {
  requirePermission(actor, 'content.update_draft')
  const record = getOwnedOrPermittedRecord(actor, id)
  const parsed = ContentPayloadSchema.parse(payload)
  if (record.status === 'PUBLISHED') {
    const nextVersion = record.currentVersion + 1
    record.currentVersion = nextVersion
    record.status = 'DRAFT'
    record.versions.push({
      version: nextVersion,
      immutable: false,
      status: 'DRAFT',
      snapshot: parsed,
      validation: validateContentPayload(parsed),
      createdBy: actor.id,
      createdAt: new Date().toISOString(),
    })
    return record
  }
  const latest = latestVersion(record)
  if (latest.immutable) throw new Error('Immutable content version cannot be edited.')
  latest.snapshot = parsed
  latest.validation = validateContentPayload(parsed)
  record.title = parsed.title
  record.slug = parsed.slug
  record.rightsStatus = parsed.source.rightsStatus
  record.translationStatus = summarizeTranslationStatus(parsed.translations)
  record.accessibilityStatus = latest.validation.some(issue => issue.field.startsWith('accessibility')) ? 'needs_alt_text' : 'passed'
  record.duplicateFingerprint = fingerprint(parsed.domain, parsed.title, parsed.body)
  return record
}

export function transitionContent(actor: AdminActor, raw: unknown) {
  const request = TransitionSchema.parse(raw)
  const record = records.get(request.id)
  if (!record) throw new Error('Content record not found.')
  const latest = latestVersion(record)

  if (request.action === 'SUBMIT_REVIEW') {
    requirePermission(actor, 'content.submit_review')
    if (record.status !== 'DRAFT' && record.status !== 'CHANGES_REQUESTED') throw new Error('Only drafts can be submitted for review.')
    record.status = 'IN_REVIEW'
  }

  if (request.action === 'REQUEST_CHANGES') {
    requirePermission(actor, 'content.request_changes')
    if (record.status !== 'IN_REVIEW') throw new Error('Changes can only be requested during review.')
    record.status = 'CHANGES_REQUESTED'
    addReviewerComment(actor, record.id, request.comment ?? 'Changes requested.')
  }

  if (request.action === 'APPROVE') {
    requirePermission(actor, 'content.approve')
    if (record.status !== 'IN_REVIEW') throw new Error('Only in-review content can be approved.')
    if (record.ownerId === actor.id) throw new Error('Reviewer cannot approve their own draft.')
    const validation = latest.validation.filter(issue => issue.severity === 'error')
    if (validation.length) throw new Error(`Cannot approve content with validation errors: ${validation.map(issue => issue.field).join(', ')}`)
    record.status = 'APPROVED'
    record.reviewerId = actor.id
  }

  if (request.action === 'SCHEDULE') {
    requirePermission(actor, 'content.schedule')
    if (record.status !== 'APPROVED') throw new Error('Only approved content can be scheduled.')
    record.status = 'SCHEDULED'
    record.scheduledAt = request.scheduleAt ?? new Date().toISOString()
  }

  if (request.action === 'PUBLISH') {
    requirePermission(actor, 'content.publish')
    if (!['APPROVED', 'SCHEDULED'].includes(record.status)) throw new Error('Only approved or scheduled content can be published.')
    if (request.confirmation !== 'CONFIRM_PUBLISH') throw new Error('Publish confirmation is required.')
    assertPublishable(record)
    record.status = 'PUBLISHED'
    record.publishedAt = new Date().toISOString()
    latest.status = 'PUBLISHED'
    latest.immutable = true
  }

  if (request.action === 'ARCHIVE') {
    requirePermission(actor, 'content.archive')
    if (request.confirmation !== 'CONFIRM_ARCHIVE') throw new Error('Archive confirmation is required.')
    record.status = 'ARCHIVED'
    record.archivedAt = new Date().toISOString()
  }

  if (request.action === 'ROLLBACK') {
    requirePermission(actor, 'content.rollback')
    if (request.confirmation !== 'CONFIRM_ROLLBACK') throw new Error('Rollback confirmation is required.')
    const source = record.versions.find(version => version.version === request.rollbackVersion)
    if (!source) throw new Error('Rollback version not found.')
    const nextVersion = record.currentVersion + 1
    record.currentVersion = nextVersion
    record.status = 'DRAFT'
    record.versions.push({
      version: nextVersion,
      immutable: false,
      status: 'DRAFT',
      snapshot: source.snapshot,
      validation: source.validation,
      createdBy: actor.id,
      createdAt: new Date().toISOString(),
    })
  }

  latestVersion(record).status = record.status
  return record
}

export function addReviewerComment(actor: AdminActor, id: string, body: string) {
  requirePermission(actor, 'content.comment')
  const record = records.get(id)
  if (!record) throw new Error('Content record not found.')
  record.comments.push({
    id: crypto.randomUUID(),
    authorId: actor.id,
    version: record.currentVersion,
    body: sanitizeImportText(body),
    resolved: false,
    createdAt: new Date().toISOString(),
  })
  return record
}

export function validateContentPayload(payload: z.infer<typeof ContentPayloadSchema>) {
  const issues: ValidationIssue[] = []
  if (!payload.title.trim()) issues.push({ field: 'title', severity: 'error', message: 'Title is required.' })
  if (!payload.objective.trim()) issues.push({ field: 'objective', severity: 'error', message: 'Learning objective is required.' })
  if (requiresAnswerKey(payload.domain) && !payload.answerKey) issues.push({ field: 'answerKey', severity: 'error', message: 'Answer key is required for objective content.' })
  if (requiresAnswerKey(payload.domain) && !payload.explanation) issues.push({ field: 'explanation', severity: 'error', message: 'Answer explanation is required.' })
  if (payload.source.rightsStatus === 'PERMISSION_REQUIRED') issues.push({ field: 'source.rightsStatus', severity: 'error', message: 'Rights must be licensed, public domain or reference-only before publish.' })
  if (!payload.source.publisher.trim()) issues.push({ field: 'source.publisher', severity: 'error', message: 'Source publisher is required.' })
  if (payload.domain === 'LISTENING_CONTENT' && !payload.accessibility.transcript) issues.push({ field: 'accessibility.transcript', severity: 'error', message: 'Listening content requires a transcript.' })
  if (payload.domain === 'MEDIA_ASSETS' && !payload.accessibility.altText && !payload.accessibility.transcript) issues.push({ field: 'accessibility.altText', severity: 'error', message: 'Media needs alt text or transcript.' })
  if (/<script|onerror=|javascript:/i.test(payload.body)) issues.push({ field: 'body', severity: 'error', message: 'Unsafe HTML or script content is not allowed.' })
  return issues
}

export function validateBulkImport(actor: AdminActor, rawRows: unknown, dryRun = true) {
  requirePermission(actor, 'content.import')
  const rows = z.array(z.record(z.string(), z.unknown())).max(500).parse(rawRows)
  const fingerprints = new Set<string>()
  const errors: Array<{ row: number; field: string; message: string }> = []
  const duplicates: Array<{ row: number; fingerprint: string }> = []
  const parsedRows: Array<z.infer<typeof ContentPayloadSchema>> = []

  rows.forEach((row, index) => {
    if (typeof row.body === 'string' && /<script|onerror=|javascript:/i.test(row.body)) {
      errors.push({ row: index + 1, field: 'body', message: 'Unsafe HTML or script content is not allowed.' })
    }
    const source = typeof row.source === 'object' && row.source ? row.source as Record<string, unknown> : null
    if (source?.rightsStatus === 'PERMISSION_REQUIRED') {
      errors.push({ row: index + 1, field: 'source.rightsStatus', message: 'Rights must be licensed, public domain or reference-only before publish.' })
    }
    const cleaned = Object.fromEntries(Object.entries(row).map(([key, value]) => [key, typeof value === 'string' ? sanitizeImportText(value) : value]))
    const parsed = ContentPayloadSchema.safeParse(cleaned)
    if (!parsed.success) {
      for (const issue of parsed.error.issues) errors.push({ row: index + 1, field: issue.path.join('.'), message: issue.message })
      return
    }
    for (const issue of validateContentPayload(parsed.data).filter(issue => issue.severity === 'error')) {
      errors.push({ row: index + 1, field: issue.field, message: issue.message })
    }
    const fp = fingerprint(parsed.data.domain, parsed.data.title, parsed.data.body)
    if (fingerprints.has(fp) || [...records.values()].some(record => record.duplicateFingerprint === fp)) {
      duplicates.push({ row: index + 1, fingerprint: fp })
    }
    fingerprints.add(fp)
    parsedRows.push(parsed.data)
  })

  const canImport = !dryRun && errors.length === 0 && duplicates.length === 0
  const importedRecords = canImport ? parsedRows.map(row => createDraftContent(actor, row)) : []

  return {
    dryRun,
    rowCount: rows.length,
    valid: errors.length === 0 && duplicates.length === 0,
    errors,
    duplicates,
    imported: importedRecords.length,
    recordIds: importedRecords.map(record => record.id),
  }
}

export async function createDraftContentDurable(actor: AdminActor, payload: unknown) {
  const record = createDraftContent(actor, payload)
  await persistContentRecord(record).catch(() => undefined)
  return record
}

export async function editContentDraftDurable(actor: AdminActor, id: string, payload: unknown) {
  await hydrateContentRecord(id).catch(() => undefined)
  const record = editContentDraft(actor, id, payload)
  await persistContentRecord(record).catch(() => undefined)
  return record
}

export async function transitionContentDurable(actor: AdminActor, raw: unknown) {
  const request = TransitionSchema.parse(raw)
  await hydrateContentRecord(request.id).catch(() => undefined)
  const record = transitionContent(actor, request)
  await persistContentRecord(record).catch(() => undefined)
  return record
}

export async function validateBulkImportDurable(actor: AdminActor, rawRows: unknown, dryRun = true) {
  await hydrateContentRecords().catch(() => undefined)
  const result = validateBulkImport(actor, rawRows, dryRun)
  await Promise.all(result.recordIds.map(id => hydrateContentRecord(id).then(record => record ? persistContentRecord(record) : undefined).catch(() => undefined)))
  await persistImportJob(actor, result, rawRows).catch(() => undefined)
  return result
}

export async function listContentRecordsDurable(filters: { domain?: AdminContentDomain; status?: EditorialStatus; search?: string } = {}) {
  await hydrateContentRecords(filters).catch(() => undefined)
  return listContentRecords(filters)
}

export function listContentRecords(filters: { domain?: AdminContentDomain; status?: EditorialStatus; search?: string } = {}) {
  return [...records.values()].filter(record => {
    if (filters.domain && record.domain !== filters.domain) return false
    if (filters.status && record.status !== filters.status) return false
    if (filters.search && !`${record.title} ${record.slug}`.toLowerCase().includes(filters.search.toLowerCase())) return false
    return true
  })
}

export function clearAdminContentForTests() {
  records.clear()
}

function getOwnedOrPermittedRecord(actor: AdminActor, id: string) {
  const record = records.get(id)
  if (!record) throw new Error('Content record not found.')
  if (record.ownerId !== actor.id && !actor.roles.includes('ADMINISTRATOR')) throw new Error('Cannot edit another editor\'s draft.')
  return record
}

function latestVersion(record: AdminContentRecord) {
  return record.versions[record.versions.length - 1]
}

function assertPublishable(record: AdminContentRecord) {
  const latest = latestVersion(record)
  const errors = latest.validation.filter(issue => issue.severity === 'error')
  if (errors.length) throw new Error(`Content is not publishable: ${errors.map(issue => issue.field).join(', ')}`)
  if (record.comments.some(comment => !comment.resolved)) throw new Error('Unresolved reviewer comments must be resolved before publish.')
}

function requiresAnswerKey(domain: AdminContentDomain) {
  return ['EXERCISES', 'QUESTION_BANK', 'READING_PASSAGES', 'LISTENING_CONTENT', 'IELTS_TESTS'].includes(domain)
}

function summarizeTranslationStatus(translations: Record<string, 'missing' | 'partial' | 'complete'>) {
  const statuses = Object.values(translations)
  if (!statuses.length || statuses.every(status => status === 'missing')) return 'missing'
  if (statuses.every(status => status === 'complete')) return 'complete'
  return 'partial'
}

export function fingerprint(domain: AdminContentDomain, title: string, body: string) {
  return crypto.createHash('sha256').update(`${domain}|${title.trim().toLowerCase()}|${body.trim().toLowerCase()}`).digest('hex')
}

export function sanitizeImportText(value: string) {
  const trimmed = value.trim()
  if (/^[=+\-@]/.test(trimmed)) return `'${trimmed}`
  return trimmed.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '').replace(/\son\w+="[^"]*"/gi, '')
}

type Phase10ContentClient = {
  adminContentItem?: {
    upsert: (args: unknown) => Promise<unknown>
    findMany: (args: unknown) => Promise<StoredContentItem[]>
    findUnique: (args: unknown) => Promise<StoredContentItem | null>
  }
  adminContentVersion?: {
    deleteMany: (args: unknown) => Promise<unknown>
    createMany: (args: unknown) => Promise<unknown>
  }
  adminReviewerComment?: {
    deleteMany: (args: unknown) => Promise<unknown>
    createMany: (args: unknown) => Promise<unknown>
  }
  adminBulkImportJob?: {
    create: (args: unknown) => Promise<unknown>
  }
}

type StoredContentItem = {
  id: string
  domain: AdminContentDomain
  title: string
  slug: string | null
  status: EditorialStatus
  currentVersion: number
  ownerId: string
  reviewerId: string | null
  scheduledAt: Date | null
  publishedAt: Date | null
  archivedAt: Date | null
  translationStatus: string
  accessibilityStatus: string
  rightsStatus: AdminContentRecord['rightsStatus']
  duplicateFingerprint: string | null
  versions?: Array<{
    version: number
    immutable: boolean
    status: EditorialStatus
    snapshot: unknown
    validation: unknown
    createdBy: string
    createdAt: Date
  }>
  comments?: Array<{
    id: string
    authorId: string
    version: number
    body: string
    resolved: boolean
    createdAt: Date
  }>
}

function phase10ContentClient() {
  return prisma as unknown as Phase10ContentClient
}

async function persistContentRecord(record: AdminContentRecord) {
  const client = phase10ContentClient()
  if (!client.adminContentItem || !client.adminContentVersion || !client.adminReviewerComment) return
  await client.adminContentItem.upsert({
    where: { id: record.id },
    create: {
      id: record.id,
      domain: record.domain,
      sourceModel: 'phase10-admin',
      sourceId: record.slug,
      title: record.title,
      slug: record.slug,
      currentVersion: record.currentVersion,
      status: record.status,
      ownerId: record.ownerId,
      reviewerId: record.reviewerId,
      scheduledAt: record.scheduledAt ? new Date(record.scheduledAt) : undefined,
      publishedAt: record.publishedAt ? new Date(record.publishedAt) : undefined,
      archivedAt: record.archivedAt ? new Date(record.archivedAt) : undefined,
      translationStatus: record.translationStatus,
      accessibilityStatus: record.accessibilityStatus,
      rightsStatus: record.rightsStatus,
      duplicateFingerprint: record.duplicateFingerprint,
    },
    update: {
      title: record.title,
      slug: record.slug,
      currentVersion: record.currentVersion,
      status: record.status,
      reviewerId: record.reviewerId,
      scheduledAt: record.scheduledAt ? new Date(record.scheduledAt) : null,
      publishedAt: record.publishedAt ? new Date(record.publishedAt) : null,
      archivedAt: record.archivedAt ? new Date(record.archivedAt) : null,
      translationStatus: record.translationStatus,
      accessibilityStatus: record.accessibilityStatus,
      rightsStatus: record.rightsStatus,
      duplicateFingerprint: record.duplicateFingerprint,
    },
  })
  await client.adminContentVersion.deleteMany({ where: { itemId: record.id } })
  if (record.versions.length) {
    await client.adminContentVersion.createMany({
      data: record.versions.map(version => ({
        itemId: record.id,
        version: version.version,
        status: version.status,
        snapshot: version.snapshot,
        validation: version.validation,
        createdBy: version.createdBy,
        immutable: version.immutable,
        createdAt: new Date(version.createdAt),
      })),
    })
  }
  await client.adminReviewerComment.deleteMany({ where: { itemId: record.id } })
  if (record.comments.length) {
    await client.adminReviewerComment.createMany({
      data: record.comments.map(comment => ({
        id: comment.id,
        itemId: record.id,
        version: comment.version,
        authorId: comment.authorId,
        body: comment.body,
        resolved: comment.resolved,
        createdAt: new Date(comment.createdAt),
      })),
    })
  }
}

async function hydrateContentRecord(id: string) {
  if (records.has(id)) return records.get(id)
  const client = phase10ContentClient()
  if (!client.adminContentItem) return undefined
  const item = await client.adminContentItem.findUnique({
    where: { id },
    include: { versions: { orderBy: { version: 'asc' } }, comments: { orderBy: { createdAt: 'asc' } } },
  })
  if (!item) return undefined
  const record = fromStoredContentItem(item)
  records.set(record.id, record)
  return record
}

async function hydrateContentRecords(filters: { domain?: AdminContentDomain; status?: EditorialStatus; search?: string } = {}) {
  const client = phase10ContentClient()
  if (!client.adminContentItem) return
  const where: Record<string, unknown> = {
    ...(filters.domain ? { domain: filters.domain } : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.search ? {
      OR: [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { slug: { contains: filters.search, mode: 'insensitive' } },
      ],
    } : {}),
  }
  const items = await client.adminContentItem.findMany({
    where,
    include: { versions: { orderBy: { version: 'asc' } }, comments: { orderBy: { createdAt: 'asc' } } },
    orderBy: { updatedAt: 'desc' },
    take: 250,
  })
  for (const item of items) {
    const record = fromStoredContentItem(item)
    records.set(record.id, record)
  }
}

async function persistImportJob(actor: AdminActor, result: ReturnType<typeof validateBulkImport>, rawRows: unknown) {
  const client = phase10ContentClient()
  if (!client.adminBulkImportJob) return
  const rows = Array.isArray(rawRows) ? rawRows : []
  const firstDomain = rows.find((row): row is { domain: AdminContentDomain } => typeof row === 'object' && row !== null && 'domain' in row && AdminContentDomainSchema.safeParse((row as { domain?: unknown }).domain).success)?.domain ?? 'QUESTION_BANK'
  await client.adminBulkImportJob.create({
    data: {
      actorId: actor.id,
      domain: firstDomain,
      dryRun: result.dryRun,
      status: result.valid ? 'validated' : 'rejected',
      rowCount: result.rowCount,
      errors: result.errors,
      duplicates: result.duplicates,
    },
  })
}

function fromStoredContentItem(item: StoredContentItem): AdminContentRecord {
  const versions = (item.versions ?? []).map(version => ({
    version: version.version,
    immutable: version.immutable,
    status: version.status,
    snapshot: typeof version.snapshot === 'object' && version.snapshot ? version.snapshot as Record<string, unknown> : {},
    validation: Array.isArray(version.validation) ? version.validation as ValidationIssue[] : [],
    createdBy: version.createdBy,
    createdAt: version.createdAt.toISOString(),
  }))
  return {
    id: item.id,
    domain: item.domain,
    title: item.title,
    slug: item.slug ?? item.id,
    status: item.status,
    currentVersion: item.currentVersion,
    ownerId: item.ownerId,
    reviewerId: item.reviewerId ?? undefined,
    scheduledAt: item.scheduledAt?.toISOString(),
    publishedAt: item.publishedAt?.toISOString(),
    archivedAt: item.archivedAt?.toISOString(),
    translationStatus: normalizeTranslationStatus(item.translationStatus),
    accessibilityStatus: normalizeAccessibilityStatus(item.accessibilityStatus),
    rightsStatus: item.rightsStatus,
    duplicateFingerprint: item.duplicateFingerprint ?? '',
    versions,
    comments: (item.comments ?? []).map(comment => ({
      id: comment.id,
      authorId: comment.authorId,
      version: comment.version,
      body: comment.body,
      resolved: comment.resolved,
      createdAt: comment.createdAt.toISOString(),
    })),
  }
}

function normalizeTranslationStatus(status: string): AdminContentRecord['translationStatus'] {
  if (status === 'complete' || status === 'partial' || status === 'missing') return status
  return 'missing'
}

function normalizeAccessibilityStatus(status: string): AdminContentRecord['accessibilityStatus'] {
  if (status === 'needs_alt_text' || status === 'passed' || status === 'unknown') return status
  return 'unknown'
}
