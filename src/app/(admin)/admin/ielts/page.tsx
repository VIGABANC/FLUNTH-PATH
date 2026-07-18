import { IeltsAdminClient } from '@/components/admin/IeltsAdminClient'
import { prisma } from '@/lib/prisma'

export default async function AdminIeltsPage() {
  const [tests, statusCounts, typeCounts, writingTasks, speakingTasks, audioAssets, visualAssets, provenance] = await Promise.all([
    prisma.ieltsTest.findMany({
      orderBy: [{ updatedAt: 'desc' }],
      take: 80,
      select: {
        id: true,
        slug: true,
        title: true,
        testType: true,
        mode: true,
        status: true,
        rightsStatus: true,
        versions: {
          orderBy: { version: 'desc' },
          take: 1,
          select: { version: true, status: true, _count: { select: { attempts: true } } },
        },
      },
    }),
    prisma.ieltsTest.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.ieltsTest.groupBy({ by: ['testType'], _count: { _all: true } }),
    prisma.writingTask.count({ where: { sourceType: 'phase11_original' } }),
    prisma.speakingTask.count({ where: { slug: { startsWith: 'ielts-speaking-set-' } } }),
    prisma.ieltsAudioAsset.count(),
    prisma.ieltsVisualAsset.count(),
    prisma.contentProvenance.count({ where: { generationBatch: 'phase11-batch-001' } }),
  ])

  const summary = [
    { label: 'Tests', value: tests.length },
    { label: 'Writing tasks', value: writingTasks },
    { label: 'Speaking sets', value: speakingTasks },
    { label: 'Media assets', value: audioAssets + visualAssets },
    { label: 'Provenance', value: provenance },
    ...statusCounts.map(item => ({ label: item.status.toLowerCase(), value: item._count._all })),
    ...typeCounts.slice(0, 4).map(item => ({ label: item.testType.toLowerCase().replaceAll('_', ' '), value: item._count._all })),
  ]

  return <IeltsAdminClient tests={tests} summary={summary} />
}
