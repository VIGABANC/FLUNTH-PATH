import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { rolesFromLegacyProfile, type AdminActor, type AdminPermission, requirePermission } from './phase10-policy'

export async function getAdminActor(): Promise<AdminActor | null> {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
  )
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const profile = await prisma.userProfile.findUnique({
    where: { id: user.id },
    select: { role: true, email: true, displayName: true },
  }).catch(() => null)

  const client = prisma as any
  const assignments = client.adminRoleAssignment
    ? await client.adminRoleAssignment.findMany({
        where: { userId: user.id, revokedAt: null },
        select: { role: true },
      }).catch(() => [])
    : []

  const roles = rolesFromLegacyProfile(profile?.role, assignments.map((assignment: { role: string }) => assignment.role as any))
  if (!roles.length) return null

  return {
    id: user.id,
    email: profile?.email ?? user.email,
    displayName: profile?.displayName ?? user.user_metadata?.display_name,
    roles,
  }
}

export async function requireAdminPermission(permission: AdminPermission) {
  const actor = await getAdminActor()
  try {
    requirePermission(actor, permission)
    return actor!
  } catch {
    return null
  }
}

export function forbidden() {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
}

export function badRequest(error: unknown) {
  return NextResponse.json({ error: error instanceof Error ? error.message : 'Invalid request' }, { status: 400 })
}
