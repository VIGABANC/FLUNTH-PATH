import prisma from '@/lib/prisma'

const sensitiveKeys = new Set(['password', 'token', 'secret', 'privatePrompt', 'recordingUrl'])

function redact(value: unknown): unknown {
  if (!value || typeof value !== 'object') return value
  if (Array.isArray(value)) return value.map(redact)
  return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([key, item]) => [
    key,
    sensitiveKeys.has(key) ? '[redacted]' : redact(item),
  ]))
}

export async function writeAuditLog(input: {
  actorId: string
  action: string
  targetType: string
  targetId?: string
  summary: string
  metadata?: Record<string, unknown>
  status?: 'success' | 'failure'
}) {
  await prisma.adminAuditLog.create({
    data: {
      actorId: input.actorId,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId,
      summary: input.summary,
      status: input.status ?? 'success',
      metadata: redact(input.metadata ?? {}) as object,
    },
  })
}
