import { NextRequest, NextResponse } from 'next/server'

import { AuditFilterSchema, listAuditDurable, rejectAuditModification } from '@/lib/admin/phase10-audit'
import { badRequest, forbidden, requireAdminPermission } from '@/lib/admin/phase10-server'

export async function GET(req: NextRequest) {
  const actor = await requireAdminPermission('audit.read')
  if (!actor) return forbidden()
  const parsed = AuditFilterSchema.safeParse({
    action: req.nextUrl.searchParams.get('action') ?? undefined,
    targetType: req.nextUrl.searchParams.get('targetType') ?? undefined,
    search: req.nextUrl.searchParams.get('search') ?? undefined,
  })
  if (!parsed.success) return badRequest('Invalid audit filter.')
  return NextResponse.json({ entries: await listAuditDurable(actor, parsed.data), appendOnly: true })
}

export async function PATCH() {
  const actor = await requireAdminPermission('audit.write')
  if (!actor) return forbidden()
  try {
    rejectAuditModification(actor)
    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Audit modification rejected' }, { status: 405 })
  }
}

export async function DELETE() {
  return NextResponse.json({ error: 'Audit logs are append-oriented and cannot be deleted through admin tools.' }, { status: 405 })
}
