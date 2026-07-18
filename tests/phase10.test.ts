import { beforeEach, describe, expect, test } from 'vitest'

import { clearAiOpsForTests, createPromptVersion, listAiOps, upsertAiModelAlias } from '@/lib/admin/phase10-ai-ops'
import { appendAudit, clearAuditForTests, listAudit, redactAuditMetadata, rejectAuditModification } from '@/lib/admin/phase10-audit'
import {
  clearAdminContentForTests,
  createDraftContent,
  editContentDraft,
  transitionContent,
  validateBulkImport,
} from '@/lib/admin/phase10-content'
import {
  hasPermission,
  isStaleRoleSession,
  requirePermission,
  sanitizeRoleAssignmentPayload,
  type AdminActor,
} from '@/lib/admin/phase10-policy'
import { assignRole, clearUsersForTests, listAdminUsers, updateUserWorkflow } from '@/lib/admin/phase10-users'

const editor: AdminActor = { id: 'editor-1', roles: ['CONTENT_EDITOR'] }
const reviewer: AdminActor = { id: 'reviewer-1', roles: ['REVIEWER'] }
const admin: AdminActor = { id: 'admin-1', roles: ['ADMINISTRATOR'] }
const learner: AdminActor = { id: 'learner-1', roles: [] }

function validPayload(overrides: Record<string, unknown> = {}) {
  return {
    domain: 'QUESTION_BANK',
    title: 'Original question set',
    slug: 'original-question-set',
    objective: 'Learners can answer original objective questions.',
    body: 'Original FluentPath question body.',
    answerKey: { q1: 'A' },
    explanation: 'The answer follows from the original explanation.',
    source: {
      title: 'Original FluentPath content',
      publisher: 'FluentPath',
      rightsStatus: 'LICENSED',
      licence: 'Internal original content',
    },
    accessibility: { altText: 'Text-only content' },
    translations: { fr: 'partial' },
    ...overrides,
  }
}

beforeEach(() => {
  clearAdminContentForTests()
  clearAiOpsForTests()
  clearAuditForTests()
  clearUsersForTests()
})

describe('Phase 10 deny-by-default authorization', () => {
  test('blocks direct admin action access for learners', () => {
    expect(hasPermission(learner, 'admin.read')).toBe(false)
    expect(() => requirePermission(learner, 'content.publish')).toThrow('Missing permission')
  })

  test('rejects arbitrary role values and mass-assignment fields', () => {
    expect(() => sanitizeRoleAssignmentPayload({
      userId: 'learner-1',
      role: 'SUPER_OWNER',
      reason: 'trying to escalate',
      confirmation: 'CONFIRM_ROLE_CHANGE',
      password: 'should-not-be-accepted',
    })).toThrow()
  })

  test('detects stale sessions after role removal', () => {
    expect(isStaleRoleSession({ roleVersion: 3, sessionRoleVersion: 2 })).toBe(true)
    expect(hasPermission({ id: 'admin-old', roles: ['ADMINISTRATOR'], roleVersion: 3, sessionRoleVersion: 2 }, 'roles.manage')).toBe(false)
  })
})

describe('Phase 10 content workflow and validation', () => {
  test('prevents editor publish and enforces reviewer separation', () => {
    const record = createDraftContent(editor, validPayload())
    transitionContent(editor, { id: record.id, action: 'SUBMIT_REVIEW' })

    expect(() => transitionContent(editor, { id: record.id, action: 'APPROVE' })).toThrow('Missing permission')
    expect(() => transitionContent({ ...reviewer, id: editor.id }, { id: record.id, action: 'APPROVE' })).toThrow('own draft')

    transitionContent(reviewer, { id: record.id, action: 'APPROVE' })
    expect(() => transitionContent(editor, { id: record.id, action: 'PUBLISH', confirmation: 'CONFIRM_PUBLISH' })).toThrow('Missing permission')
  })

  test('makes published versions immutable and creates a new draft when edited', () => {
    const record = createDraftContent(editor, validPayload())
    transitionContent(editor, { id: record.id, action: 'SUBMIT_REVIEW' })
    transitionContent(reviewer, { id: record.id, action: 'APPROVE' })
    transitionContent(admin, { id: record.id, action: 'PUBLISH', confirmation: 'CONFIRM_PUBLISH' })

    expect(record.versions[0].immutable).toBe(true)
    editContentDraft(admin, record.id, validPayload({ title: 'Updated original set', slug: 'updated-original-set' }))
    expect(record.status).toBe('DRAFT')
    expect(record.currentVersion).toBe(2)
    expect(record.versions[0].immutable).toBe(true)
    expect(record.versions[1].immutable).toBe(false)
  })

  test('blocks insecure direct object reference edits across editors', () => {
    const record = createDraftContent(editor, validPayload())
    expect(() => editContentDraft({ id: 'editor-2', roles: ['CONTENT_EDITOR'] }, record.id, validPayload({ title: 'Stolen edit' }))).toThrow('another editor')
  })

  test('validates answer keys, source rights and accessibility before publish', () => {
    const record = createDraftContent(editor, validPayload({
      answerKey: undefined,
      source: { title: 'Unknown', publisher: 'Unknown', rightsStatus: 'PERMISSION_REQUIRED' },
    }))
    expect(record.versions[0].validation.map(issue => issue.field)).toContain('answerKey')
    expect(record.versions[0].validation.map(issue => issue.field)).toContain('source.rightsStatus')
  })

  test('dry-run imports catch malicious rows and duplicates without writing', () => {
    const first = validPayload({ title: 'Duplicate row', slug: 'duplicate-row' })
    const result = validateBulkImport(editor, [
      first,
      first,
      {
        ...validPayload({ title: '=cmd|bad', slug: 'formula-row', body: '<script>alert(1)</script>' }),
        source: { title: 'No rights', publisher: 'Unknown', rightsStatus: 'PERMISSION_REQUIRED' },
      },
    ], true)

    expect(result.dryRun).toBe(true)
    expect(result.imported).toBe(0)
    expect(result.duplicates.length).toBeGreaterThan(0)
    expect(result.errors.map(error => error.field)).toContain('body')
    expect(result.errors.map(error => error.field)).toContain('source.rightsStatus')
  })
})

describe('Phase 10 AI operations security', () => {
  test('rejects arbitrary model IDs from the browser', () => {
    expect(() => upsertAiModelAlias(admin, {
      feature: 'TUTOR',
      alias: 'expensive-model',
      provider: 'openai',
      modelId: 'unapproved-paid-model',
      timeoutMs: 15000,
      maxOutputTokens: 1000,
      temperature: 0.2,
      dailyLimit: 100,
      userLimit: 10,
      rolloutPercentage: 100,
      enabled: true,
      confirmation: 'CONFIRM_AI_OPS_CHANGE',
    })).toThrow('allowlist')
  })

  test('does not expose private prompt text through AI ops listing', () => {
    createPromptVersion(admin, {
      feature: 'TUTOR',
      name: 'Tutor safe reply',
      privatePrompt: 'This is a private production prompt that must not be exposed.',
      schemaVersion: 'phase10.v1',
      structuredOutputSchema: { type: 'object' },
      rolloutPercentage: 0,
      confirmation: 'CONFIRM_PROMPT_VERSION',
    })

    const visible = JSON.stringify(listAiOps(admin))
    expect(visible).not.toContain('private production prompt')
    expect(visible).toContain('privatePromptRedacted')
  })
})

describe('Phase 10 audit and user management', () => {
  test('redacts secrets and rejects audit-log modification', () => {
    appendAudit(admin, {
      action: 'ai_ops.prompt_change\nforged',
      targetType: 'ai_prompt',
      status: 'success',
      summary: 'Changed prompt',
      metadata: { token: 'secret-token', privatePrompt: 'hidden', safe: 'ok' },
    })

    const entries = listAudit(admin)
    expect(entries[0].action).not.toContain('\n')
    expect(entries[0].metadata).toEqual({ safe: 'ok' })
    expect(redactAuditMetadata({ password: 'x', visible: true })).toEqual({ visible: true })
    expect(() => rejectAuditModification(admin)).toThrow('cannot be modified')
  })

  test('enforces privileged confirmations for user workflows and role assignment', () => {
    expect(() => assignRole(reviewer, {
      userId: 'learner-1',
      role: 'ADMINISTRATOR',
      reason: 'Reviewer should not grant roles',
      confirmation: 'CONFIRM_ROLE_CHANGE',
    })).toThrow('Missing permission')

    const updated = assignRole(admin, {
      userId: 'learner-1',
      role: 'REVIEWER',
      reason: 'Add reviewer permissions for editorial queue',
      confirmation: 'CONFIRM_ROLE_CHANGE',
    })
    expect(updated.roles).toContain('REVIEWER')

    expect(() => updateUserWorkflow(admin, {
      userId: 'learner-1',
      action: 'SUSPEND',
      reason: 'Suspicious account activity',
      confirmation: 'NOPE',
    })).toThrow('confirmation')

    expect(listAdminUsers(admin, { role: 'REVIEWER' })).toHaveLength(1)
  })
})
