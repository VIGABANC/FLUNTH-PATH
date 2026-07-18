import { NextResponse } from 'next/server'

import { appendAudit } from '@/lib/admin/phase10-audit'
import { validateBulkImportDurable } from '@/lib/admin/phase10-content'
import { badRequest, forbidden, requireAdminPermission } from '@/lib/admin/phase10-server'

export async function POST(req: Request) {
  const actor = await requireAdminPermission('content.import')
  if (!actor) return forbidden()
  try {
    const body = await req.json()
    const result = await validateBulkImportDurable(actor, body.rows, body.dryRun !== false)
    appendAudit(actor, {
      action: 'content.bulk_import_validate',
      targetType: 'bulk_import',
      status: result.valid ? 'success' : 'failure',
      summary: `${result.rowCount} import row(s) validated`,
      metadata: { dryRun: result.dryRun, errors: result.errors.length, duplicates: result.duplicates.length },
    })
    return NextResponse.json(result)
  } catch (error) {
    return badRequest(error)
  }
}
