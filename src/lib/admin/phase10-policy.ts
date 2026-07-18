import { z } from 'zod'

export const AdminRoleSchema = z.enum(['CONTENT_EDITOR', 'REVIEWER', 'ADMINISTRATOR'])
export type AdminRole = z.infer<typeof AdminRoleSchema>

export const EditorialStatusSchema = z.enum([
  'DRAFT',
  'IN_REVIEW',
  'CHANGES_REQUESTED',
  'APPROVED',
  'SCHEDULED',
  'PUBLISHED',
  'ARCHIVED',
])
export type EditorialStatus = z.infer<typeof EditorialStatusSchema>

export const AdminContentDomainSchema = z.enum([
  'COURSES',
  'LEVELS',
  'MODULES',
  'GRAMMAR_LESSONS',
  'EXERCISES',
  'QUESTION_BANK',
  'VOCABULARY',
  'VERBS',
  'READING_PASSAGES',
  'LISTENING_CONTENT',
  'WRITING_TASKS',
  'SPEAKING_TASKS',
  'IELTS_TESTS',
  'MEDIA_ASSETS',
  'TRANSLATIONS',
  'SOURCE_RIGHTS',
])
export type AdminContentDomain = z.infer<typeof AdminContentDomainSchema>

export type AdminPermission =
  | 'admin.read'
  | 'content.create'
  | 'content.update_draft'
  | 'content.submit_review'
  | 'content.comment'
  | 'content.request_changes'
  | 'content.approve'
  | 'content.schedule'
  | 'content.publish'
  | 'content.archive'
  | 'content.rollback'
  | 'content.import'
  | 'ai_ops.read'
  | 'ai_ops.manage'
  | 'users.read'
  | 'users.manage'
  | 'roles.manage'
  | 'audit.read'
  | 'audit.write'

const ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  CONTENT_EDITOR: [
    'admin.read',
    'content.create',
    'content.update_draft',
    'content.submit_review',
    'content.comment',
    'content.import',
  ],
  REVIEWER: [
    'admin.read',
    'content.comment',
    'content.request_changes',
    'content.approve',
    'audit.read',
  ],
  ADMINISTRATOR: [
    'admin.read',
    'content.create',
    'content.update_draft',
    'content.submit_review',
    'content.comment',
    'content.request_changes',
    'content.approve',
    'content.schedule',
    'content.publish',
    'content.archive',
    'content.rollback',
    'content.import',
    'ai_ops.read',
    'ai_ops.manage',
    'users.read',
    'users.manage',
    'roles.manage',
    'audit.read',
    'audit.write',
  ],
}

export type AdminActor = {
  id: string
  email?: string | null
  displayName?: string | null
  roles: AdminRole[]
  roleVersion?: number
  sessionRoleVersion?: number
}

export function rolesFromLegacyProfile(role?: string | null, assigned: AdminRole[] = []) {
  const roles = new Set<AdminRole>(assigned)
  if (role === 'ADMIN' || role === 'ADMINISTRATOR') roles.add('ADMINISTRATOR')
  if (role === 'EDITOR' || role === 'CONTENT_EDITOR') roles.add('CONTENT_EDITOR')
  if (role === 'REVIEWER') roles.add('REVIEWER')
  return [...roles]
}

export function hasPermission(actor: AdminActor | null | undefined, permission: AdminPermission) {
  if (!actor) return false
  if (isStaleRoleSession(actor)) return false
  return actor.roles.some(role => ROLE_PERMISSIONS[role]?.includes(permission))
}

export function requirePermission(actor: AdminActor | null | undefined, permission: AdminPermission) {
  if (!hasPermission(actor, permission)) {
    throw new AdminAuthorizationError(`Missing permission: ${permission}`)
  }
}

export function isStaleRoleSession(actor: Pick<AdminActor, 'roleVersion' | 'sessionRoleVersion'>) {
  if (actor.roleVersion === undefined || actor.sessionRoleVersion === undefined) return false
  return actor.sessionRoleVersion < actor.roleVersion
}

export function sanitizeRoleInput(value: unknown): AdminRole {
  return AdminRoleSchema.parse(value)
}

export function sanitizeRoleAssignmentPayload(payload: unknown) {
  return z.object({
    userId: z.string().min(1),
    role: AdminRoleSchema,
    reason: z.string().min(8).max(500),
    confirmation: z.literal('CONFIRM_ROLE_CHANGE'),
  }).parse(payload)
}

export function sanitizeUserUpdatePayload(payload: unknown) {
  return z.object({
    userId: z.string().min(1),
    action: z.enum(['SUSPEND', 'REACTIVATE', 'REQUEST_EXPORT', 'REQUEST_DELETION', 'SET_USAGE_LIMIT']),
    usageLimit: z.number().int().positive().max(100000).optional(),
    reason: z.string().min(8).max(500),
    confirmation: z.string().min(1),
  }).superRefine((value, ctx) => {
    if (['SUSPEND', 'REQUEST_DELETION'].includes(value.action) && value.confirmation !== 'CONFIRM_PRIVILEGED_ACTION') {
      ctx.addIssue({ code: 'custom', path: ['confirmation'], message: 'Privileged action confirmation is required.' })
    }
  }).parse(payload)
}

export class AdminAuthorizationError extends Error {
  status = 403
}
