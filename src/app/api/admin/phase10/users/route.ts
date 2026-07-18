import { NextRequest, NextResponse } from 'next/server'

import { appendAudit } from '@/lib/admin/phase10-audit'
import { AdminRoleSchema } from '@/lib/admin/phase10-policy'
import { assignRoleDurable, listAdminUsersDurable, updateUserWorkflowDurable } from '@/lib/admin/phase10-users'
import { badRequest, forbidden, requireAdminPermission } from '@/lib/admin/phase10-server'

export async function GET(req: NextRequest) {
  const actor = await requireAdminPermission('users.read')
  if (!actor) return forbidden()
  const role = AdminRoleSchema.optional().safeParse(req.nextUrl.searchParams.get('role') ?? undefined)
  if (!role.success) return badRequest('Invalid role filter.')
  return NextResponse.json({
    users: await listAdminUsersDurable(actor, {
      search: req.nextUrl.searchParams.get('search') ?? undefined,
      status: req.nextUrl.searchParams.get('status') ?? undefined,
      role: role.data,
    }),
    hiddenByDefault: ['passwords', 'tokens', 'private writing submissions', 'recordings'],
  })
}

export async function PATCH(req: Request) {
  const actor = await requireAdminPermission('users.manage')
  if (!actor) return forbidden()
  let body: Record<string, unknown> = {}
  try {
    body = await req.json()
    if (body.kind === 'role_assignment') {
      const user = await assignRoleDurable(actor, body.payload)
      appendAudit(actor, {
        action: 'user.role_assign',
        targetType: 'user',
        targetId: user.id,
        status: 'success',
        summary: `Assigned role for ${user.email}`,
        metadata: { roles: user.roles },
      })
      return NextResponse.json({ user })
    }
    const user = await updateUserWorkflowDurable(actor, body.payload)
    const payload = typeof body.payload === 'object' && body.payload ? body.payload as { action?: string } : {}
    appendAudit(actor, {
      action: `user.${payload.action?.toLowerCase?.() ?? 'update'}`,
      targetType: 'user',
      targetId: user.id,
      status: 'success',
      summary: `Updated user ${user.email}`,
      metadata: { status: user.status, usageLimit: user.usageLimit },
    })
    return NextResponse.json({ user })
  } catch (error) {
    appendAudit(actor, {
      action: body?.kind === 'role_assignment' ? 'user.role_assign_failed' : 'user.update_failed',
      targetType: 'user',
      status: 'failure',
      summary: 'User or role operation failed',
      metadata: { error: error instanceof Error ? error.message : 'unknown' },
    })
    return badRequest(error)
  }
}
