import crypto from 'crypto'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { type AdminActor, requirePermission } from './phase10-policy'

export type AdminAuditEntry = {
  id: string
  actorId: string
  action: string
  targetType: string
  targetId?: string
  status: 'success' | 'failure'
  summary: string
  metadata: Record<string, unknown>
  createdAt: string
}

const auditLog: AdminAuditEntry[] = []

export function appendAudit(actor: AdminActor, input: Omit<AdminAuditEntry, 'id' | 'actorId' | 'createdAt'>) {
  const entry: AdminAuditEntry = {
    id: crypto.randomUUID(),
    actorId: actor.id,
    action: sanitizeLogText(input.action),
    targetType: sanitizeLogText(input.targetType),
    targetId: input.targetId ? sanitizeLogText(input.targetId) : undefined,
    status: input.status,
    summary: sanitizeLogText(input.summary),
    metadata: redactAuditMetadata(input.metadata),
    createdAt: new Date().toISOString(),
  }
  auditLog.push(entry)
  void persistAuditEntry(entry).catch(() => undefined)
  return entry
}

export function listAudit(actor: AdminActor, filters: { action?: string; targetType?: string; search?: string } = {}) {
  requirePermission(actor, 'audit.read')
  return auditLog.filter(entry => {
    if (filters.action && entry.action !== filters.action) return false
    if (filters.targetType && entry.targetType !== filters.targetType) return false
    if (filters.search && !`${entry.action} ${entry.summary} ${entry.targetType}`.toLowerCase().includes(filters.search.toLowerCase())) return false
    return true
  }).slice(-200).reverse()
}

export async function listAuditDurable(actor: AdminActor, filters: { action?: string; targetType?: string; search?: string } = {}) {
  requirePermission(actor, 'audit.read')
  const localEntries = listAudit(actor, filters)
  const client = prisma as unknown as {
    adminAuditLog?: {
      findMany: (args: {
        where: Record<string, unknown>
        orderBy: { createdAt: 'desc' }
        take: number
      }) => Promise<Array<{
        id: string
        actorId: string
        action: string
        targetType: string
        targetId: string | null
        status: string
        summary: string
        metadata: unknown
        createdAt: Date
      }>>
    }
  }
  if (!client.adminAuditLog) return localEntries

  const where: Record<string, unknown> = {
    ...(filters.action ? { action: filters.action } : {}),
    ...(filters.targetType ? { targetType: filters.targetType } : {}),
    ...(filters.search ? {
      OR: [
        { action: { contains: filters.search, mode: 'insensitive' } },
        { targetType: { contains: filters.search, mode: 'insensitive' } },
        { summary: { contains: filters.search, mode: 'insensitive' } },
      ],
    } : {}),
  }

  const persisted = await client.adminAuditLog.findMany({ where, orderBy: { createdAt: 'desc' }, take: 200 })
  const merged = new Map<string, AdminAuditEntry>()
  for (const entry of persisted.map(fromPersistedAudit)) merged.set(entry.id, entry)
  for (const entry of localEntries) merged.set(entry.id, entry)
  return [...merged.values()]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 200)
}

export function rejectAuditModification(actor: AdminActor) {
  requirePermission(actor, 'audit.write')
  throw new Error('Audit logs are append-oriented and cannot be modified through admin tools.')
}

export function redactAuditMetadata(metadata: Record<string, unknown>) {
  const blocked = new Set(['password', 'token', 'secret', 'privatePrompt', 'recordingUrl', 'writingSubmission', 'rawResponse'])
  return Object.fromEntries(Object.entries(metadata).filter(([key]) => !blocked.has(key)))
}

export function sanitizeLogText(value: string) {
  return value.replace(/[\r\n\t]/g, ' ').slice(0, 500)
}

export function clearAuditForTests() {
  auditLog.length = 0
}

export const AuditFilterSchema = z.object({
  action: z.string().optional(),
  targetType: z.string().optional(),
  search: z.string().optional(),
})

async function persistAuditEntry(entry: AdminAuditEntry) {
  const client = prisma as unknown as {
    adminAuditLog?: {
      create: (args: {
        data: {
          id: string
          actorId: string
          action: string
          targetType: string
          targetId?: string
          status: string
          summary: string
          metadata: Record<string, unknown>
          createdAt: Date
        }
      }) => Promise<unknown>
    }
  }
  if (!client.adminAuditLog) return
  await client.adminAuditLog.create({
    data: {
      id: entry.id,
      actorId: entry.actorId,
      action: entry.action,
      targetType: entry.targetType,
      targetId: entry.targetId,
      status: entry.status,
      summary: entry.summary,
      metadata: entry.metadata,
      createdAt: new Date(entry.createdAt),
    },
  })
}

function fromPersistedAudit(entry: {
  id: string
  actorId: string
  action: string
  targetType: string
  targetId: string | null
  status: string
  summary: string
  metadata: unknown
  createdAt: Date
}): AdminAuditEntry {
  return {
    id: entry.id,
    actorId: entry.actorId,
    action: entry.action,
    targetType: entry.targetType,
    targetId: entry.targetId ?? undefined,
    status: entry.status === 'failure' ? 'failure' : 'success',
    summary: entry.summary,
    metadata: typeof entry.metadata === 'object' && entry.metadata ? entry.metadata as Record<string, unknown> : {},
    createdAt: entry.createdAt.toISOString(),
  }
}
