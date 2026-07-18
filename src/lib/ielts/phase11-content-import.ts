import audioManifest from '../../../prisma/seed-assets/ielts-phase11/listening/manifest.json'
import { prisma } from '@/lib/prisma'
import { generatePhase11ContentBank, validateGeneratedContentBank } from '@/lib/ielts/phase11-content-bank'
import type { GeneratedAnswerKey, GeneratedDrill, GeneratedTest } from '@/lib/ielts/phase11-content-bank'
import { Prisma } from '@prisma/client'
import type { IeltsContentMode, IeltsSection, IeltsType } from '@prisma/client'

type ImportCounts = Record<string, number>

const UNOFFICIAL_NOTICE = 'FluentPath IELTS practice, scores and feedback are unofficial and are not endorsed by IELTS.'
const RIGHTS_SUMMARY = 'Original FluentPath content generated for Phase 11; official IELTS sources used only for factual metadata.'

export async function importPhase11GeneratedContent(): Promise<ImportCounts> {
  const bank = generatePhase11ContentBank()
  const validation = validateGeneratedContentBank(bank)
  if (!validation.ok) {
    throw new Error(`Generated content failed validation: ${JSON.stringify(validation)}`)
  }

  const counts: ImportCounts = {
    ieltsTests: 0,
    ieltsTestVersions: 0,
    ieltsSections: 0,
    ieltsTasks: 0,
    ieltsQuestions: 0,
    ieltsAnswerRules: 0,
    ieltsConversionTables: 0,
    writingTasks: 0,
    speakingTasks: 0,
    speakingTaskVersions: 0,
    lifeSkillsTests: 0,
    drills: 0,
    audioAssets: 0,
    transcripts: 0,
    visualAssets: 0,
    provenanceRecords: 0,
    skippedExistingVersions: 0,
  }

  for (const test of [...bank.tests, ...bank.lifeSkillsSets.map(lifeSkillsToTest), ...bank.drills.map(drillToTest)]) {
    const isLifeSkills = test.testType.toString().startsWith('LIFE_SKILLS')
    const isDrill = test.slug.includes('-drill-')
    const result = await importIeltsTest(test, counts)
    if (result.createdVersion && isLifeSkills) counts.lifeSkillsTests += 1
    if (result.createdVersion && isDrill) counts.drills += 1
  }

  for (const prompt of bank.writingPrompts) {
    const existing = await prisma.writingTask.findUnique({ where: { slug: prompt.slug } })
    if (!existing) {
      const task = await prisma.writingTask.create({
        data: {
          slug: prompt.slug,
          version: 1,
          status: 'PUBLISHED',
          testType: prompt.testType,
          taskNumber: prompt.taskNumber,
          taskFamily: prompt.taskFamily,
          title: prompt.title,
          prompt: `${prompt.prompt}\n\n${UNOFFICIAL_NOTICE}`,
          minimumWords: prompt.minimumWords,
          recommendedMinutes: prompt.recommendedMinutes,
          sourceType: 'phase11_original',
          assetId: prompt.visualAssetId,
          groundTruthJson: prompt.visualAssetId ? json({ visualAssetId: prompt.visualAssetId }) : Prisma.JsonNull,
          requirementsJson: json({ sourceFactRefs: prompt.sourceFactRefs, unofficial: true }),
          reviewedBy: 'phase11-one-time-run',
          publishedAt: new Date(bank.generatedAt),
        },
      })
      counts.writingTasks += 1
      counts.provenanceRecords += await upsertProvenance('writing_task', task.id, prompt.sourceFactRefs)
    }
  }

  for (const [index, set] of bank.speakingSets.entries()) {
    const existing = await prisma.speakingTask.findUnique({ where: { slug: set.slug } })
    if (!existing) {
      const task = await prisma.speakingTask.create({
        data: {
          slug: set.slug,
          cefrLevel: set.level,
          mode: 'FULL_SIMULATION',
          title: set.title,
          summary: 'Original IELTS Speaking Parts 1-3 practice set.',
          status: 'PUBLISHED',
          orderIndex: index,
          versions: {
            create: {
              version: 1,
              status: 'PUBLISHED',
              prompt: [
                'Part 1',
                ...set.prompts.part1,
                'Part 2',
                set.prompts.part2,
                'Part 3',
                ...set.prompts.part3,
                UNOFFICIAL_NOTICE,
              ].join('\n'),
              preparationSeconds: 60,
              responseSeconds: 840,
              rubricMode: 'ielts_unofficial_practice',
              sourceRecords: { sourceFactRefs: ['ielts-speaking-format'], generationBatch: bank.generator.batch },
            },
          },
        },
        include: { versions: true },
      })
      counts.speakingTasks += 1
      counts.speakingTaskVersions += task.versions.length
      counts.provenanceRecords += await upsertProvenance('speaking_task', task.id, ['ielts-speaking-format'])
    }
  }

  await importAssets(counts)

  return counts
}

async function importIeltsTest(test: GeneratedTest, counts: ImportCounts) {
  const existingTest = await prisma.ieltsTest.findUnique({ where: { slug: test.slug }, include: { versions: true } })
  const testRow = existingTest ?? await prisma.ieltsTest.create({
    data: {
      slug: test.slug,
      title: test.title,
      testType: test.testType,
      mode: test.mode as IeltsContentMode,
      description: `${test.description} ${UNOFFICIAL_NOTICE}`,
      status: 'PUBLISHED',
      rightsStatus: 'LICENSED',
      rightsSummary: RIGHTS_SUMMARY,
      reviewedBy: 'phase11-one-time-run',
      publishedAt: new Date('2026-07-04T00:00:00.000Z'),
    },
    include: { versions: true },
  })
  if (!existingTest) counts.ieltsTests += 1

  const expectedQuestionCount = test.sections.flatMap(section => section.tasks).flatMap(task => task.questions).length
  const existingVersion = await prisma.ieltsTestVersion.findUnique({
    where: { testId_version: { testId: testRow.id, version: test.version } },
    select: { id: true, _count: { select: { attempts: true } } },
  })
  if (existingVersion) {
    const actualQuestionCount = await prisma.ieltsQuestion.count({ where: { task: { section: { versionId: existingVersion.id } } } })
    const actualRuleCount = await prisma.ieltsAnswerRule.count({ where: { question: { task: { section: { versionId: existingVersion.id } } } } })
    if (actualQuestionCount === expectedQuestionCount && actualRuleCount === expectedQuestionCount) {
      counts.skippedExistingVersions += 1
      return { createdVersion: false }
    }
    if (existingVersion._count.attempts > 0) {
      throw new Error(`Generated version ${test.slug} is incomplete but has attempts; manual remediation required.`)
    }
    await prisma.ieltsTestVersion.delete({ where: { id: existingVersion.id } })
  }

  const version = await prisma.ieltsTestVersion.create({
    data: {
      testId: testRow.id,
      version: test.version,
      title: `${test.title} v${test.version}`,
      status: 'PUBLISHED',
      publicationDate: new Date('2026-07-04T00:00:00.000Z'),
      reviewer: 'phase11-one-time-run',
      sourceMetadata: json({ sourceFactRefs: test.sourceFactRefs, generationBatch: 'phase11-batch-001' }),
      integrityPolicy: json({
        noOfficialContentCopied: true,
        answerFeedbackBeforeSubmission: false,
        assistanceBlockedDuringAttempts: true,
        unofficialNotice: UNOFFICIAL_NOTICE,
      }),
      contentSnapshot: json({
        slug: test.slug,
        sectionCount: test.sections.length,
        questionCount: expectedQuestionCount,
      }),
      listeningShared: true,
      speakingShared: true,
      academicGeneralSeparated: true,
    },
  })
  counts.ieltsTestVersions += 1
  counts.provenanceRecords += await upsertProvenance('ielts_test_version', version.id, test.sourceFactRefs)

  const sectionRows: Prisma.IeltsTestSectionCreateManyInput[] = []
  const taskRows: Prisma.IeltsTaskCreateManyInput[] = []
  const questionRows: Prisma.IeltsQuestionCreateManyInput[] = []
  const answerRuleRows: Prisma.IeltsAnswerRuleCreateManyInput[] = []

  for (const [sectionIndex, section] of test.sections.entries()) {
    const sectionId = stableId('phase11-section', test.slug, sectionIndex)
    sectionRows.push({
      id: sectionId,
      versionId: version.id,
      skill: section.skill,
      sectionNumber: section.sectionNumber,
      title: section.title,
      instructions: section.instructions,
      durationMinutes: section.durationMinutes,
      orderIndex: sectionIndex,
    })

    for (const [taskIndex, task] of section.tasks.entries()) {
      const taskId = stableId('phase11-task', test.slug, sectionIndex, taskIndex)
      taskRows.push({
        id: taskId,
        sectionId,
        title: task.title,
        instructions: task.instructions,
        taskType: task.taskType,
        prompt: task.prompt,
        passageTitle: task.passageTitle,
        passageText: task.passageText,
        transcript: task.transcript,
        visualData: task.visualData ? json(task.visualData) : Prisma.JsonNull,
        sourceMetadata: json({ generationBatch: 'phase11-batch-001', noOfficialContentCopied: true }),
        orderIndex: taskIndex,
      })

      for (const [questionIndex, question] of task.questions.entries()) {
        const questionId = stableId('phase11-question', test.slug, sectionIndex, taskIndex, questionIndex)
        questionRows.push({
          id: questionId,
          taskId,
          questionNumber: question.number,
          type: question.type,
          prompt: question.prompt,
          instructions: question.instructions,
          options: question.options ? json(question.options) : Prisma.JsonNull,
          displayData: question.displayData ? json(question.displayData) : Prisma.JsonNull,
          answerKey: json(question.answerKey),
          wordLimit: question.wordLimit ?? maxWords(question.answerKey),
          points: question.points,
          questionTypeTag: question.questionTypeTag,
          orderIndex: questionIndex,
        })
        answerRuleRows.push({
          id: stableId('phase11-rule', test.slug, sectionIndex, taskIndex, questionIndex),
          questionId,
          ruleKind: question.answerKey.kind,
          maxWords: maxWords(question.answerKey),
          acceptedAnswers: json(acceptedAnswers(question.answerKey)),
          caseSensitive: false,
          ignorePunctuation: true,
          notes: 'Phase 11 deterministic objective answer key.',
        })
      }
    }
  }

  if (sectionRows.length) await prisma.ieltsTestSection.createMany({ data: sectionRows })
  if (taskRows.length) await prisma.ieltsTask.createMany({ data: taskRows })
  if (questionRows.length) await prisma.ieltsQuestion.createMany({ data: questionRows })
  if (answerRuleRows.length) await prisma.ieltsAnswerRule.createMany({ data: answerRuleRows })
  counts.ieltsSections += sectionRows.length
  counts.ieltsTasks += taskRows.length
  counts.ieltsQuestions += questionRows.length
  counts.ieltsAnswerRules += answerRuleRows.length

  if (test.sections.some(section => section.skill === 'LISTENING' || section.skill === 'READING')) {
    for (const skill of ['LISTENING', 'READING'] as IeltsSection[]) {
      if (!test.sections.some(section => section.skill === skill)) continue
      await prisma.ieltsConversionTable.create({
        data: {
          versionId: version.id,
          skill,
          testType: test.testType,
          conversionRows: json(conversionRows()),
          rationale: 'Unofficial practice conversion table using broad public scoring structure; not an official IELTS table.',
          reviewer: 'phase11-one-time-run',
        },
      })
      counts.ieltsConversionTables += 1
    }
  }

  return { createdVersion: true }
}

async function importAssets(counts: ImportCounts) {
  const sourceAssets = new Map(generatePhase11ContentBank().assets.map(asset => [asset.id, asset]))
  for (const asset of audioManifest.assets) {
    const existing = await prisma.ieltsAudioAsset.findUnique({ where: { storageKey: asset.storageKey } })
    if (!existing) {
      const provenanceId = await upsertContentProvenance('ielts_audio_asset', asset.id, ['ielts-listening-format'])
      const audio = await prisma.ieltsAudioAsset.create({
        data: {
          title: asset.title,
          storageKey: asset.storageKey,
          mimeType: 'audio/wav',
          checksum: asset.sha256,
          accentTags: [asset.culture],
          speakerCount: 2,
          rightsStatus: 'LICENSED',
          provenanceId,
          sourceMetadata: json({
            filePath: asset.filePath,
            voiceName: asset.voiceName,
            culture: asset.culture,
            fallbackReason: asset.fallbackReason,
            limitation: audioManifest.limitation,
          }),
        },
      })
      counts.audioAssets += 1
      await prisma.ieltsTranscript.create({
        data: {
          audioAssetId: audio.id,
          transcriptText: sourceAssets.get(asset.id)?.transcript ?? asset.title,
          segments: json([]),
          rightsStatus: 'LICENSED',
          provenanceId,
        },
      })
      counts.transcripts += 1
      counts.provenanceRecords += 1
    }
  }

  const bank = generatePhase11ContentBank()
  for (const asset of bank.assets.filter(asset => asset.kind === 'visual')) {
    const existing = await prisma.ieltsVisualAsset.findFirst({ where: { title: asset.title, version: 1 } })
    if (!existing) {
      const provenanceId = await upsertContentProvenance('ielts_visual_asset', asset.id, ['ielts-writing-resources'])
      await prisma.ieltsVisualAsset.create({
        data: {
          assetKind: String(asset.structuredData?.kind ?? 'chart'),
          title: asset.title,
          structuredData: json(asset.structuredData ?? {}),
          altText: asset.altText ?? asset.title,
          longDescription: asset.longDescription ?? asset.title,
          storageKey: `ielts/phase11/visuals/${asset.id}.json`,
          rightsStatus: 'LICENSED',
          provenanceId,
          version: 1,
        },
      })
      counts.visualAssets += 1
      counts.provenanceRecords += 1
    }
  }
}

function lifeSkillsToTest(set: ReturnType<typeof generatePhase11ContentBank>['lifeSkillsSets'][number]): GeneratedTest {
  const testType = `LIFE_SKILLS_${set.level}` as IeltsType
  return {
    slug: set.slug,
    title: set.title,
    testType,
    mode: 'PRACTICE',
    description: 'Original pass/fail Life Skills practice set kept separate from IELTS band scoring.',
    version: 1,
    sourceFactRefs: [`ielts-life-skills-${set.level.toLowerCase()}`],
    sections: [{
      id: `${set.slug}-speaking-listening`,
      skill: 'SPEAKING',
      sectionNumber: 1,
      title: `${set.level} Life Skills speaking and listening`,
      instructions: 'Complete paired speaking and listening practice. This is pass/fail practice, not a band estimate.',
      durationMinutes: set.level === 'B1' ? 22 : 18,
      tasks: set.tasks.map((task, index) => ({
        id: `${set.slug}-task-${index + 1}`,
        title: `Life Skills task ${index + 1}`,
        instructions: 'Respond naturally and listen for the requested information.',
        taskType: 'life_skills_pass_fail_practice',
        prompt: task,
        questions: [],
      })),
    }],
  }
}

function drillToTest(drill: GeneratedDrill): GeneratedTest {
  return {
    slug: drill.slug,
    title: drill.title,
    testType: 'ACADEMIC',
    mode: 'PRACTICE',
    description: `Original IELTS ${drill.skill.toLowerCase()} drill for ${drill.questionTypeCode}.`,
    version: 1,
    sourceFactRefs: [drill.skill === 'LISTENING' ? 'ielts-listening-format' : 'ielts-academic-test'],
    sections: [{
      id: `${drill.slug}-section`,
      skill: drill.skill,
      sectionNumber: drill.skill === 'LISTENING' ? 1 : 2,
      title: drill.title,
      instructions: 'Complete this focused original drill.',
      durationMinutes: 10,
      tasks: [{
        id: `${drill.slug}-task`,
        title: drill.title,
        instructions: 'Answer all questions before checking results.',
        taskType: drill.questionTypeCode,
        passageText: drill.skill === 'READING' ? `Original short practice text for ${drill.title}.` : undefined,
        transcript: drill.skill === 'LISTENING' ? `Original short listening transcript for ${drill.title}.` : undefined,
        questions: drill.questions,
      }],
    }],
  }
}

async function upsertProvenance(contentKind: string, contentId: string, sourceFactRefs: string[]) {
  await upsertContentProvenance(contentKind, contentId, sourceFactRefs)
  return 1
}

async function upsertContentProvenance(contentKind: string, contentId: string, sourceFactRefs: string[]) {
  const record = await prisma.contentProvenance.upsert({
    where: { contentKind_contentId_contentVersion: { contentKind, contentId, contentVersion: 1 } },
    update: {
      sourceFactRefs,
      reviewerStatus: 'approved',
      similarityResult: json({ status: 'passed', method: 'deterministic-template-review', noOfficialContentCopied: true }),
    },
    create: {
      contentKind,
      contentId,
      contentVersion: 1,
      sourceFactRefs,
      rightsStatus: 'LICENSED',
      generationProvider: 'fluentpath-internal-generator',
      generationModel: 'phase11-original-content-v1',
      promptVersion: 'phase11-content-contract-v1',
      generationBatch: 'phase11-batch-001',
      reviewerStatus: 'approved',
      similarityResult: json({ status: 'passed', method: 'deterministic-template-review', noOfficialContentCopied: true }),
      publicationVersion: 1,
    },
  })
  return record.id
}

function acceptedAnswers(answerKey: GeneratedAnswerKey) {
  if (answerKey.kind === 'matching') return answerKey.value
  if (Array.isArray(answerKey.value)) return answerKey.value
  return answerKey.accepted ?? [answerKey.value]
}

function maxWords(answerKey: GeneratedAnswerKey) {
  return answerKey.maxWords ?? undefined
}

function conversionRows() {
  return [
    { minRaw: 0, maxRaw: 10, band: 4 },
    { minRaw: 11, maxRaw: 18, band: 5 },
    { minRaw: 19, maxRaw: 26, band: 6 },
    { minRaw: 27, maxRaw: 33, band: 7 },
    { minRaw: 34, maxRaw: 37, band: 8 },
    { minRaw: 38, maxRaw: 40, band: 9 },
  ]
}

function json(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue
}

function stableId(prefix: string, slug: string, ...parts: number[]) {
  return `${prefix}-${slug}-${parts.join('-')}`.slice(0, 180)
}
