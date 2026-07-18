import { NextRequest, NextResponse } from 'next/server'

import { appendAudit } from '@/lib/admin/phase10-audit'
import { activatePromptVersionDurable, createPromptVersionDurable, listAiOpsDurable, upsertAiModelAliasDurable } from '@/lib/admin/phase10-ai-ops'
import { badRequest, forbidden, requireAdminPermission } from '@/lib/admin/phase10-server'

export async function GET() {
  const actor = await requireAdminPermission('ai_ops.read')
  if (!actor) return forbidden()
  return NextResponse.json(await listAiOpsDurable(actor))
}

export async function POST(req: Request) {
  const actor = await requireAdminPermission('ai_ops.manage')
  if (!actor) return forbidden()
  let body: Record<string, unknown> = {}
  try {
    body = await req.json()
    if (body.kind === 'prompt_version') {
      const prompt = await createPromptVersionDurable(actor, body.payload)
      appendAudit(actor, {
        action: 'ai_ops.prompt_version_create',
        targetType: 'ai_prompt',
        targetId: prompt.id,
        status: 'success',
        summary: `Created prompt version for ${prompt.feature}`,
        metadata: { feature: prompt.feature, name: prompt.name },
      })
      return NextResponse.json({ prompt }, { status: 201 })
    }
    const alias = await upsertAiModelAliasDurable(actor, body.payload)
    appendAudit(actor, {
      action: 'ai_ops.model_alias_upsert',
      targetType: 'ai_model_alias',
      targetId: alias.id,
      status: 'success',
      summary: `Updated model alias ${alias.alias}`,
      metadata: { feature: alias.feature, provider: alias.provider },
    })
    return NextResponse.json({ alias }, { status: 201 })
  } catch (error) {
    appendAudit(actor, {
      action: body?.kind === 'prompt_version' ? 'ai_ops.prompt_version_create_failed' : 'ai_ops.model_alias_upsert_failed',
      targetType: body?.kind === 'prompt_version' ? 'ai_prompt' : 'ai_model_alias',
      status: 'failure',
      summary: 'AI operations change rejected',
      metadata: { error: error instanceof Error ? error.message : 'unknown' },
    })
    return badRequest(error)
  }
}

export async function PATCH(req: NextRequest) {
  const actor = await requireAdminPermission('ai_ops.manage')
  if (!actor) return forbidden()
  try {
    const body = await req.json()
    const prompt = await activatePromptVersionDurable(actor, body.feature, body.name, body.version, body.confirmation)
    appendAudit(actor, {
      action: 'ai_ops.prompt_rollout',
      targetType: 'ai_prompt',
      targetId: prompt.id,
      status: 'success',
      summary: `Activated prompt ${prompt.name} v${prompt.activeVersion}`,
      metadata: { feature: prompt.feature, activeVersion: prompt.activeVersion },
    })
    return NextResponse.json({ prompt })
  } catch (error) {
    appendAudit(actor, {
      action: 'ai_ops.prompt_rollout_failed',
      targetType: 'ai_prompt',
      status: 'failure',
      summary: 'Prompt rollout rejected',
      metadata: { error: error instanceof Error ? error.message : 'unknown' },
    })
    return badRequest(error)
  }
}
