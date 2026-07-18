import { beforeEach, describe, expect, test, vi } from 'vitest'
import { NextRequest } from 'next/server'

const mocks = vi.hoisted(() => ({
  requireAdminPermission: vi.fn(),
  appendAudit: vi.fn(),
  findMany: vi.fn(),
  groupBy: vi.fn(),
  count: vi.fn(),
  updateTest: vi.fn(),
  findFirstVersion: vi.fn(),
  updateVersion: vi.fn(),
  transaction: vi.fn(),
}))

vi.mock('@/lib/admin/phase10-server', () => ({
  requireAdminPermission: mocks.requireAdminPermission,
  forbidden: () => Response.json({ error: 'Forbidden' }, { status: 403 }),
}))

vi.mock('@/lib/admin/phase10-audit', () => ({
  appendAudit: mocks.appendAudit,
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    ieltsTest: {
      findMany: mocks.findMany,
      groupBy: mocks.groupBy,
      update: mocks.updateTest,
    },
    ieltsTestVersion: {
      findFirst: mocks.findFirstVersion,
      update: mocks.updateVersion,
    },
    writingTask: { count: mocks.count },
    speakingTask: { count: mocks.count },
    ieltsAudioAsset: { count: mocks.count },
    ieltsVisualAsset: { count: mocks.count },
    contentProvenance: { count: mocks.count },
    $transaction: mocks.transaction,
  },
}))

import { GET, PATCH } from '@/app/api/admin/ielts/content/route'

describe('Phase 11 IELTS admin content route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.requireAdminPermission.mockResolvedValue({ id: 'admin-1', roles: ['ADMINISTRATOR'] })
    mocks.findMany.mockResolvedValue([])
    mocks.groupBy.mockResolvedValue([])
    mocks.count.mockResolvedValue(0)
  })

  test('requires admin read access for inventory', async () => {
    const response = await GET(new NextRequest('http://localhost/api/admin/ielts/content'))
    expect(response.status).toBe(200)
    expect(mocks.requireAdminPermission).toHaveBeenCalledWith('admin.read')
  })

  test('publishes an IELTS test with content publish permission and audit logging', async () => {
    mocks.updateTest.mockResolvedValueOnce({ id: 'test-1', slug: 'academic-mock-1', status: 'PUBLISHED' })

    const response = await PATCH(new Request('http://localhost/api/admin/ielts/content', {
      method: 'PATCH',
      body: JSON.stringify({ testId: 'test-1', action: 'PUBLISH', reason: 'Ready for Phase 11 review' }),
    }))

    expect(response.status).toBe(200)
    expect(mocks.requireAdminPermission).toHaveBeenCalledWith('content.publish')
    expect(mocks.updateTest).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'test-1' },
      data: expect.objectContaining({ status: 'PUBLISHED' }),
    }))
    expect(mocks.appendAudit).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      action: 'ielts.content.publish',
      status: 'success',
    }))
  })

  test('rolls back by archiving the latest version and parent test', async () => {
    mocks.transaction.mockImplementationOnce(async callback => callback({
      ieltsTestVersion: {
        findFirst: mocks.findFirstVersion,
        update: mocks.updateVersion,
      },
      ieltsTest: {
        update: mocks.updateTest,
      },
    }))
    mocks.findFirstVersion.mockResolvedValueOnce({ id: 'version-1' })
    mocks.updateTest.mockResolvedValueOnce({ id: 'test-1', slug: 'academic-mock-1', status: 'ARCHIVED' })

    const response = await PATCH(new Request('http://localhost/api/admin/ielts/content', {
      method: 'PATCH',
      body: JSON.stringify({ testId: 'test-1', action: 'ROLLBACK', reason: 'Rollback latest generated version' }),
    }))

    expect(response.status).toBe(200)
    expect(mocks.requireAdminPermission).toHaveBeenCalledWith('content.rollback')
    expect(mocks.updateVersion).toHaveBeenCalledWith({ where: { id: 'version-1' }, data: { status: 'ARCHIVED' } })
    expect(mocks.updateTest).toHaveBeenCalledWith({ where: { id: 'test-1' }, data: { status: 'ARCHIVED' } })
  })
})
