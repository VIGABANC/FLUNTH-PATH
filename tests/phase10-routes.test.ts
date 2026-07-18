import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import type { AdminActor } from '@/lib/admin/phase10-policy'

const routeState = vi.hoisted(() => ({
  actor: null as AdminActor | null,
}))

vi.mock('@/lib/admin/phase10-server', async () => {
  const actual = await vi.importActual<typeof import('@/lib/admin/phase10-server')>('@/lib/admin/phase10-server')
  const policy = await vi.importActual<typeof import('@/lib/admin/phase10-policy')>('@/lib/admin/phase10-policy')
  return {
    ...actual,
    requireAdminPermission: vi.fn(async (permission) => {
      if (!routeState.actor || !policy.hasPermission(routeState.actor, permission)) return null
      return routeState.actor
    }),
  }
})

import { GET as getAudit, DELETE as deleteAudit } from '@/app/api/admin/phase10/audit/route'
import { POST as postAiOps } from '@/app/api/admin/phase10/ai-ops/route'
import { PATCH as patchContent, POST as postContent } from '@/app/api/admin/phase10/content/route'
import { POST as postImport } from '@/app/api/admin/phase10/import/route'
import { GET as getOverview } from '@/app/api/admin/phase10/overview/route'
import { PATCH as patchUsers } from '@/app/api/admin/phase10/users/route'
import { clearAiOpsForTests } from '@/lib/admin/phase10-ai-ops'
import { clearAuditForTests, listAudit } from '@/lib/admin/phase10-audit'
import { clearAdminContentForTests, listContentRecords } from '@/lib/admin/phase10-content'
import { clearUsersForTests } from '@/lib/admin/phase10-users'

const editor: AdminActor = { id: 'editor-1', roles: ['CONTENT_EDITOR'] }
const reviewer: AdminActor = { id: 'reviewer-1', roles: ['REVIEWER'] }
const admin: AdminActor = { id: 'admin-1', roles: ['ADMINISTRATOR'] }

function validPayload(overrides: Record<string, unknown> = {}) {
  return {
    domain: 'QUESTION_BANK',
    title: 'Route original item',
    slug: 'route-original-item',
    objective: 'Learners can answer original route-tested content.',
    body: 'Original FluentPath body for route testing.',
    answerKey: { q1: 'A' },
    explanation: 'Original explanation.',
    source: {
      title: 'Original FluentPath content',
      publisher: 'FluentPath',
      rightsStatus: 'LICENSED',
      licence: 'Internal original content',
    },
    accessibility: { altText: 'Text-only item' },
    translations: { fr: 'missing' },
    ...overrides,
  }
}

beforeEach(() => {
  routeState.actor = null
  clearAdminContentForTests()
  clearAiOpsForTests()
  clearAuditForTests()
  clearUsersForTests()
})

describe('Phase 10 admin route security', () => {
  test('blocks direct overview access for learners and anonymous users', async () => {
    routeState.actor = null
    const response = await getOverview()
    expect(response.status).toBe(403)
  })

  test('prevents editor publish attempts through the content route and audits failure', async () => {
    routeState.actor = editor
    const createResponse = await postContent(new Request('http://localhost/api/admin/phase10/content', {
      method: 'POST',
      body: JSON.stringify(validPayload()),
    }))
    const created = await createResponse.json()

    await patchContent(new Request('http://localhost/api/admin/phase10/content', {
      method: 'PATCH',
      body: JSON.stringify({ transition: { id: created.record.id, action: 'SUBMIT_REVIEW' } }),
    }))

    const publishResponse = await patchContent(new Request('http://localhost/api/admin/phase10/content', {
      method: 'PATCH',
      body: JSON.stringify({ transition: { id: created.record.id, action: 'PUBLISH', confirmation: 'CONFIRM_PUBLISH' } }),
    }))

    expect(publishResponse.status).toBe(400)
    routeState.actor = admin
    expect(listAudit(admin).map(entry => entry.action)).toContain('content.transition_failed')
  })

  test('prevents reviewer role grants through the users route', async () => {
    routeState.actor = reviewer
    const response = await patchUsers(new Request('http://localhost/api/admin/phase10/users', {
      method: 'PATCH',
      body: JSON.stringify({
        kind: 'role_assignment',
        payload: {
          userId: 'learner-1',
          role: 'ADMINISTRATOR',
          reason: 'Reviewer privilege escalation attempt',
          confirmation: 'CONFIRM_ROLE_CHANGE',
        },
      }),
    }))

    expect(response.status).toBe(403)
  })

  test('rejects arbitrary model IDs and does not expose private prompt text', async () => {
    routeState.actor = admin
    const badModel = await postAiOps(new Request('http://localhost/api/admin/phase10/ai-ops', {
      method: 'POST',
      body: JSON.stringify({
        kind: 'alias',
        payload: {
          feature: 'TUTOR',
          alias: 'untrusted',
          provider: 'openai',
          modelId: 'arbitrary-paid-model',
          timeoutMs: 15000,
          maxOutputTokens: 1000,
          temperature: 0.2,
          dailyLimit: 100,
          userLimit: 10,
          rolloutPercentage: 100,
          enabled: true,
          confirmation: 'CONFIRM_AI_OPS_CHANGE',
        },
      }),
    }))
    expect(badModel.status).toBe(400)

    const promptResponse = await postAiOps(new Request('http://localhost/api/admin/phase10/ai-ops', {
      method: 'POST',
      body: JSON.stringify({
        kind: 'prompt_version',
        payload: {
          feature: 'TUTOR',
          name: 'Safe tutor prompt',
          privatePrompt: 'This private prompt must remain hidden from browser responses.',
          schemaVersion: 'phase10.route.v1',
          structuredOutputSchema: { type: 'object' },
          rolloutPercentage: 0,
          confirmation: 'CONFIRM_PROMPT_VERSION',
        },
      }),
    }))
    const body = JSON.stringify(await promptResponse.json())
    expect(body).not.toContain('must remain hidden')
    expect(body).toContain('privatePromptRedacted')
  })

  test('non-dry-run imports create drafts only after validation passes', async () => {
    routeState.actor = editor
    const response = await postImport(new Request('http://localhost/api/admin/phase10/import', {
      method: 'POST',
      body: JSON.stringify({ dryRun: false, rows: [validPayload({ title: 'Imported original item', slug: 'imported-original-item' })] }),
    }))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.imported).toBe(1)
    expect(body.recordIds).toHaveLength(1)
    expect(listContentRecords({ search: 'Imported original item' })).toHaveLength(1)
  })

  test('audit routes are append-only and hidden from unauthorized users', async () => {
    routeState.actor = null
    expect((await getAudit(new NextRequest('http://localhost/api/admin/phase10/audit'))).status).toBe(403)
    expect((await deleteAudit()).status).toBe(405)
  })
})
