import { NextResponse } from 'next/server'
import { appendAudit } from '@/lib/admin/phase10-audit'
import { forbidden, requireAdminPermission } from '@/lib/admin/phase10-server'
import { getPhase11Catalogue, importPhase11OfficialCatalogue } from '@/lib/ielts/phase11-catalog'

export async function GET() {
  const actor = await requireAdminPermission('admin.read')
  if (!actor) return forbidden()
  return NextResponse.json(getPhase11Catalogue())
}

export async function POST() {
  const actor = await requireAdminPermission('content.publish')
  if (!actor) return forbidden()
  try {
    const counts = await importPhase11OfficialCatalogue()
    appendAudit(actor, {
      action: 'ielts.catalog.import_official_metadata',
      targetType: 'IELTS_TESTS',
      status: 'success',
      summary: 'Imported Phase 11 official IELTS metadata catalogue',
      metadata: counts,
    })
    return NextResponse.json({ counts })
  } catch (error) {
    appendAudit(actor, {
      action: 'ielts.catalog.import_official_metadata',
      targetType: 'IELTS_TESTS',
      status: 'failure',
      summary: 'Phase 11 official IELTS metadata import failed',
      metadata: { error: error instanceof Error ? error.message : 'unknown' },
    })
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Import failed' }, { status: 400 })
  }
}
