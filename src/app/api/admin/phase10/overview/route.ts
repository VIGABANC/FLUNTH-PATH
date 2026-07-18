import { NextResponse } from 'next/server'

import { listContentRecordsDurable } from '@/lib/admin/phase10-content'
import { badRequest, forbidden, requireAdminPermission } from '@/lib/admin/phase10-server'

export async function GET() {
  const actor = await requireAdminPermission('admin.read')
  if (!actor) return forbidden()
  try {
    const records = await listContentRecordsDurable()
    const byStatus = records.reduce<Record<string, number>>((acc, record) => {
      acc[record.status] = (acc[record.status] ?? 0) + 1
      return acc
    }, {})
    const byDomain = records.reduce<Record<string, number>>((acc, record) => {
      acc[record.domain] = (acc[record.domain] ?? 0) + 1
      return acc
    }, {})
    return NextResponse.json({
      actor: { id: actor.id, email: actor.email, roles: actor.roles },
      counts: {
        totalContent: records.length,
        inReview: byStatus.IN_REVIEW ?? 0,
        approved: byStatus.APPROVED ?? 0,
        published: byStatus.PUBLISHED ?? 0,
        archived: byStatus.ARCHIVED ?? 0,
      },
      byStatus,
      byDomain,
      safety: [
        'Deny-by-default authorization is enforced server-side.',
        'Published content versions are immutable.',
        'Private prompts, tokens, passwords, writing submissions and recordings are hidden by default.',
        'The browser can only choose approved model aliases, never arbitrary provider model IDs.',
      ],
    })
  } catch (error) {
    return badRequest(error)
  }
}
