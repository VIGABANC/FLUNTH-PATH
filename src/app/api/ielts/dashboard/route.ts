import { NextRequest, NextResponse } from 'next/server'
import { PHASE8_MOCKS, PHASE8_QUESTION_TYPES } from '@/lib/ielts/phase8-content'
import { listPersistedResults } from '@/lib/ielts/attempt-store'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import type { IeltsTestType } from '@/lib/ielts/types'

export async function GET(req: NextRequest) {
  const user = await getCurrentUser().catch(() => null)
  const testType = (req.nextUrl.searchParams.get('testType') as IeltsTestType | null) ?? 'ACADEMIC'
  const results = user ? (await listPersistedResults(user.id, testType)).map(attempt => attempt.result!) : []
  const snapshot = user ? await prisma.ieltsReadinessSnapshot.findFirst({
    where: { userId: user.id, testType },
    orderBy: { createdAt: 'desc' },
  }).catch(() => null) : null
  const normalizedMocks = await prisma.ieltsTest.findMany({
    where: {
      testType,
      status: 'PUBLISHED',
      mode: { in: ['FULL_MOCK', 'SECTION_TEST'] },
    },
    orderBy: [{ mode: 'asc' }, { title: 'asc' }],
    take: 40,
    select: { slug: true, title: true, versions: { where: { status: 'PUBLISHED' }, orderBy: { version: 'desc' }, take: 1, select: { version: true } } },
  }).catch(() => [])
  const latest = results[0] ?? null
  const weakQuestionTypes = latest?.weakQuestionTypes ?? snapshot?.weakQuestionTypes ?? PHASE8_QUESTION_TYPES.slice(0, 4).map(type => type.toLowerCase().replaceAll('_', ' '))
  const timingIssues = latest?.timingIssues ?? snapshot?.timingIssues ?? ['No timed full mock completed yet.']
  const readinessScore = latest?.readinessScore ?? snapshot?.readinessScore ?? 38
  const recommendedNextPractice = latest?.recommendedNextPractice ?? snapshot?.recommendedNextPractice ?? ['Start a timed Reading section', 'Review spelling and word limits', 'Complete one Speaking Studio simulation']

  return NextResponse.json({
    testType,
    targetBand: 6.5,
    latestCompleteMockEstimate: latest?.overallBandEstimate ?? snapshot?.latestOverallBand ?? null,
    skillEstimates: latest?.sectionEstimate ?? [],
    confidence: latest?.confidence ?? 'low',
    daysToTarget: 42,
    scoreHistory: results.map((result, index) => ({
      label: `Mock ${results.length - index}`,
      overall: result.overallBandEstimate,
      readiness: result.readinessScore,
    })),
    weakQuestionTypes,
    timingIssues,
    recentErrors: weakQuestionTypes.map(type => `Review ${type} answer rules.`),
    recommendedNextPractice,
    readinessScore,
    readinessExplanation: 'Readiness is a FluentPath preparation metric based on coverage, consistency, weak question types and timing. It is not an IELTS score.',
    availableMocks: normalizedMocks.length
      ? normalizedMocks.map(mock => ({ slug: mock.slug, title: mock.title, version: mock.versions[0]?.version ?? 1 }))
      : PHASE8_MOCKS.filter(mock => mock.testType === testType).map(mock => ({ slug: mock.slug, title: mock.title, version: mock.version })),
    unofficialNotice: 'FluentPath is independent and every IELTS result here is an unofficial practice estimate.',
  })
}
