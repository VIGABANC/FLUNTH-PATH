import crypto from 'crypto'
import { prisma } from '@/lib/prisma'
import {
  type AdminActor,
  requirePermission,
  sanitizeRoleAssignmentPayload,
  sanitizeUserUpdatePayload,
  type AdminRole,
} from './phase10-policy'

export type AdminUserRecord = {
  id: string
  email: string
  displayName?: string
  roles: AdminRole[]
  status: 'active' | 'suspended' | 'deletion_requested'
  onboardingDone: boolean
  lastActivityAt?: string
  usageLimit: number
  roleVersion: number
  workflows: Array<{ id: string; kind: 'DATA_EXPORT' | 'DELETION'; status: string; requestedBy: string; createdAt: string }>
}

const users = new Map<string, AdminUserRecord>()

export function seedAdminUsersForTests() {
  if (users.size) return
  users.set('learner-1', {
    id: 'learner-1',
    email: 'learner@example.com',
    displayName: 'Learner One',
    roles: [],
    status: 'active',
    onboardingDone: true,
    usageLimit: 50,
    roleVersion: 1,
    workflows: [],
  })
}

export function listAdminUsers(actor: AdminActor, filters: { search?: string; role?: AdminRole; status?: string } = {}) {
  requirePermission(actor, 'users.read')
  seedAdminUsersForTests()
  return [...users.values()].filter(user => {
    if (filters.search && !`${user.email} ${user.displayName ?? ''}`.toLowerCase().includes(filters.search.toLowerCase())) return false
    if (filters.role && !user.roles.includes(filters.role)) return false
    if (filters.status && user.status !== filters.status) return false
    return true
  }).map(publicUser)
}

export async function listAdminUsersDurable(actor: AdminActor, filters: { search?: string; role?: AdminRole; status?: string } = {}) {
  requirePermission(actor, 'users.read')
  await hydrateAdminUsers().catch(() => undefined)
  return listAdminUsers(actor, filters)
}

export function assignRole(actor: AdminActor, raw: unknown) {
  requirePermission(actor, 'roles.manage')
  const parsed = sanitizeRoleAssignmentPayload(raw)
  seedAdminUsersForTests()
  const user = users.get(parsed.userId)
  if (!user) throw new Error('User not found.')
  if (!user.roles.includes(parsed.role)) user.roles.push(parsed.role)
  user.roleVersion += 1
  return publicUser(user)
}

export async function assignRoleDurable(actor: AdminActor, raw: unknown) {
  const parsed = sanitizeRoleAssignmentPayload(raw)
  const user = assignRole(actor, raw)
  await persistRoleAssignment(actor, user.id, parsed.role, parsed.reason).catch(() => undefined)
  await persistUserControl(actor, user).catch(() => undefined)
  return user
}

export function updateUserWorkflow(actor: AdminActor, raw: unknown) {
  requirePermission(actor, 'users.manage')
  const parsed = sanitizeUserUpdatePayload(raw)
  seedAdminUsersForTests()
  const user = users.get(parsed.userId)
  if (!user) throw new Error('User not found.')
  if (parsed.action === 'SUSPEND') user.status = 'suspended'
  if (parsed.action === 'REACTIVATE') user.status = 'active'
  if (parsed.action === 'SET_USAGE_LIMIT') user.usageLimit = parsed.usageLimit ?? user.usageLimit
  if (parsed.action === 'REQUEST_EXPORT' || parsed.action === 'REQUEST_DELETION') {
    user.workflows.push({
      id: crypto.randomUUID(),
      kind: parsed.action === 'REQUEST_EXPORT' ? 'DATA_EXPORT' : 'DELETION',
      status: 'REQUESTED',
      requestedBy: actor.id,
      createdAt: new Date().toISOString(),
    })
    if (parsed.action === 'REQUEST_DELETION') user.status = 'deletion_requested'
  }
  return publicUser(user)
}

export async function updateUserWorkflowDurable(actor: AdminActor, raw: unknown) {
  const before = listAdminUsers(actor).find(user => typeof raw === 'object' && raw !== null && 'userId' in raw && user.id === (raw as { userId?: unknown }).userId)
  const user = updateUserWorkflow(actor, raw)
  await persistUserControl(actor, user).catch(() => undefined)
  const afterWorkflow = user.workflows.at(-1)
  if (afterWorkflow && before?.workflows.length !== user.workflows.length) {
    await persistWorkflowRequest(afterWorkflow, user.id).catch(() => undefined)
  }
  return user
}

export function clearUsersForTests() {
  users.clear()
}

function publicUser(user: AdminUserRecord) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    roles: user.roles,
    status: user.status,
    onboardingDone: user.onboardingDone,
    lastActivityAt: user.lastActivityAt,
    usageLimit: user.usageLimit,
    roleVersion: user.roleVersion,
    workflows: user.workflows,
  }
}

type PublicAdminUserRecord = ReturnType<typeof publicUser>

type Phase10UsersClient = {
  userProfile?: {
    findMany: (args: unknown) => Promise<Array<{
      id: string
      email: string
      displayName: string | null
      onboardingDone: boolean
      updatedAt: Date
    }>>
  }
  adminRoleAssignment?: {
    findMany: (args: unknown) => Promise<Array<{ userId: string; role: AdminRole; createdAt: Date }>>
    findFirst: (args: unknown) => Promise<unknown>
    create: (args: unknown) => Promise<unknown>
  }
  adminUserControl?: {
    findMany: (args: unknown) => Promise<Array<{ userId: string; status: string; usageLimit: number; roleVersion: number }>>
    upsert: (args: unknown) => Promise<unknown>
  }
  adminDataWorkflowRequest?: {
    findMany: (args: unknown) => Promise<Array<{
      id: string
      userId: string
      kind: 'DATA_EXPORT' | 'DELETION'
      status: string
      requestedBy: string
      createdAt: Date
    }>>
    create: (args: unknown) => Promise<unknown>
  }
}

function phase10UsersClient() {
  return prisma as unknown as Phase10UsersClient
}

async function hydrateAdminUsers() {
  const client = phase10UsersClient()
  if (!client.userProfile || !client.adminRoleAssignment || !client.adminUserControl || !client.adminDataWorkflowRequest) return
  const [profiles, roleAssignments, controls, workflows] = await Promise.all([
    client.userProfile.findMany({ take: 500, orderBy: { updatedAt: 'desc' } }),
    client.adminRoleAssignment.findMany({ where: { revokedAt: null }, orderBy: { createdAt: 'asc' } }),
    client.adminUserControl.findMany({ take: 500 }),
    client.adminDataWorkflowRequest.findMany({ take: 500, orderBy: { createdAt: 'desc' } }),
  ])
  const byUser = new Map<string, AdminUserRecord>()
  for (const profile of profiles) {
    byUser.set(profile.id, {
      id: profile.id,
      email: profile.email,
      displayName: profile.displayName ?? undefined,
      roles: [],
      status: 'active',
      onboardingDone: profile.onboardingDone,
      lastActivityAt: profile.updatedAt.toISOString(),
      usageLimit: 50,
      roleVersion: 1,
      workflows: [],
    })
  }
  for (const assignment of roleAssignments) {
    const user = byUser.get(assignment.userId) ?? fallbackUser(assignment.userId)
    if (!user.roles.includes(assignment.role)) user.roles.push(assignment.role)
    byUser.set(user.id, user)
  }
  for (const control of controls) {
    const user = byUser.get(control.userId) ?? fallbackUser(control.userId)
    user.status = normalizeUserStatus(control.status)
    user.usageLimit = control.usageLimit
    user.roleVersion = control.roleVersion
    byUser.set(user.id, user)
  }
  for (const workflow of workflows) {
    const user = byUser.get(workflow.userId) ?? fallbackUser(workflow.userId)
    user.workflows.push({
      id: workflow.id,
      kind: workflow.kind,
      status: workflow.status,
      requestedBy: workflow.requestedBy,
      createdAt: workflow.createdAt.toISOString(),
    })
    byUser.set(user.id, user)
  }
  for (const user of byUser.values()) users.set(user.id, user)
}

async function persistRoleAssignment(actor: AdminActor, userId: string, role: AdminRole | undefined, reason: string) {
  const client = phase10UsersClient()
  if (!role || !client.adminRoleAssignment) return
  const existing = await client.adminRoleAssignment.findFirst({ where: { userId, role, revokedAt: null } })
  if (existing) return
  await client.adminRoleAssignment.create({ data: { userId, role, grantedBy: actor.id, reason } })
}

async function persistUserControl(actor: AdminActor, user: PublicAdminUserRecord) {
  const client = phase10UsersClient()
  if (!client.adminUserControl) return
  await client.adminUserControl.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      status: user.status,
      usageLimit: user.usageLimit,
      roleVersion: user.roleVersion,
      updatedBy: actor.id,
    },
    update: {
      status: user.status,
      usageLimit: user.usageLimit,
      roleVersion: user.roleVersion,
      updatedBy: actor.id,
    },
  })
}

async function persistWorkflowRequest(workflow: AdminUserRecord['workflows'][number], userId: string) {
  const client = phase10UsersClient()
  if (!client.adminDataWorkflowRequest) return
  await client.adminDataWorkflowRequest.create({
    data: {
      id: workflow.id,
      userId,
      kind: workflow.kind,
      status: workflow.status,
      requestedBy: workflow.requestedBy,
      metadata: {},
    },
  })
}

function fallbackUser(id: string): AdminUserRecord {
  return {
    id,
    email: `${id}@unknown.local`,
    roles: [],
    status: 'active',
    onboardingDone: false,
    usageLimit: 50,
    roleVersion: 1,
    workflows: [],
  }
}

function normalizeUserStatus(status: string): AdminUserRecord['status'] {
  if (status === 'suspended' || status === 'deletion_requested') return status
  return 'active'
}
