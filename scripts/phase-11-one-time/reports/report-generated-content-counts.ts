import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })
dotenv.config()

async function main() {
  const { prisma } = await import('../../../src/lib/prisma')
  const counts = {
    ieltsTests: await prisma.ieltsTest.count(),
    ieltsTestVersions: await prisma.ieltsTestVersion.count(),
    ieltsSections: await prisma.ieltsTestSection.count(),
    ieltsTasks: await prisma.ieltsTask.count(),
    ieltsQuestions: await prisma.ieltsQuestion.count(),
    ieltsAnswerRules: await prisma.ieltsAnswerRule.count(),
    phase11WritingTasks: await prisma.writingTask.count({ where: { sourceType: 'phase11_original' } }),
    phase11SpeakingTasks: await prisma.speakingTask.count({ where: { slug: { startsWith: 'ielts-speaking-set-' } } }),
    ieltsAudioAssets: await prisma.ieltsAudioAsset.count(),
    ieltsTranscripts: await prisma.ieltsTranscript.count(),
    ieltsVisualAssets: await prisma.ieltsVisualAsset.count(),
    phase11Provenance: await prisma.contentProvenance.count({ where: { generationBatch: 'phase11-batch-001' } }),
    missingAnswerRules: await prisma.ieltsQuestion.count({ where: { rules: { none: {} } } }),
    testsByType: await prisma.ieltsTest.groupBy({ by: ['testType'], _count: { _all: true } }),
    testsByMode: await prisma.ieltsTest.groupBy({ by: ['mode'], _count: { _all: true } }),
  }
  console.log(JSON.stringify(counts, null, 2))
  await prisma.$disconnect()
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
