import type { PrismaClient } from '@prisma/client'
import { PHASE8_MOCKS, PHASE8_STRATEGY_LESSONS } from '../src/lib/ielts/phase8-content'

function prismaAny(prisma: PrismaClient) {
  return prisma as any
}

export async function seedPhase8(prisma: PrismaClient) {
  const db = prismaAny(prisma)

  for (const mock of PHASE8_MOCKS) {
    const test = await db.ieltsTest.upsert({
      where: { slug: mock.slug },
      create: {
        slug: mock.slug,
        title: mock.title,
        testType: mock.testType,
        mode: 'FULL_MOCK',
        description: `${mock.title} is an original FluentPath IELTS practice mock.`,
        status: 'PUBLISHED',
        rightsStatus: 'LICENSED',
        rightsSummary: mock.rightsSummary,
        reviewedBy: mock.reviewer,
        publishedAt: new Date(mock.publicationDate),
      },
      update: {
        title: mock.title,
        testType: mock.testType,
        mode: 'FULL_MOCK',
        status: 'PUBLISHED',
        rightsSummary: mock.rightsSummary,
        reviewedBy: mock.reviewer,
        publishedAt: new Date(mock.publicationDate),
      },
    })

    const version = await db.ieltsTestVersion.upsert({
      where: { testId_version: { testId: test.id, version: mock.version } },
      create: {
        testId: test.id,
        version: mock.version,
        title: mock.title,
        status: 'PUBLISHED',
        publicationDate: new Date(mock.publicationDate),
        reviewer: mock.reviewer,
        sourceMetadata: mock.sourceMetadata,
        integrityPolicy: {
          noTutor: true,
          noTranslation: true,
          noDictionary: true,
          noGrammarCorrection: true,
          noFeedbackBeforeSubmission: true,
          answerKeysServerSide: true,
        },
        contentSnapshot: mock,
        listeningShared: true,
        speakingShared: true,
        academicGeneralSeparated: true,
      },
      update: {
        title: mock.title,
        status: 'PUBLISHED',
        publicationDate: new Date(mock.publicationDate),
        reviewer: mock.reviewer,
        sourceMetadata: mock.sourceMetadata,
        integrityPolicy: {
          noTutor: true,
          noTranslation: true,
          noDictionary: true,
          noGrammarCorrection: true,
          noFeedbackBeforeSubmission: true,
          answerKeysServerSide: true,
        },
        contentSnapshot: mock,
        listeningShared: true,
        speakingShared: true,
        academicGeneralSeparated: true,
      },
    })

    await db.ieltsConversionTable.deleteMany({ where: { versionId: version.id } })
    await db.ieltsTestSection.deleteMany({ where: { versionId: version.id } })

    for (let sectionIndex = 0; sectionIndex < mock.sections.length; sectionIndex++) {
      const section = mock.sections[sectionIndex]
      const createdSection = await db.ieltsTestSection.create({
        data: {
          versionId: version.id,
          skill: section.skill,
          sectionNumber: sectionIndex + 1,
          title: section.title,
          instructions: section.instructions,
          durationMinutes: section.durationMinutes,
          orderIndex: sectionIndex,
        },
      })

      for (let taskIndex = 0; taskIndex < section.tasks.length; taskIndex++) {
        const task = section.tasks[taskIndex]
        const createdTask = await db.ieltsTask.create({
          data: {
            sectionId: createdSection.id,
            title: task.title,
            instructions: task.instructions,
            taskType: task.id,
            prompt: task.prompt,
            passageTitle: task.passageTitle,
            passageText: task.passageText,
            transcript: task.transcript,
            visualData: null,
            sourceMetadata: mock.sourceMetadata,
            orderIndex: taskIndex,
          },
        })

        const taskQuestions = section.questions.filter(question => task.questionIds.includes(question.id))
        for (let questionIndex = 0; questionIndex < taskQuestions.length; questionIndex++) {
          const question = taskQuestions[questionIndex]
          const createdQuestion = await db.ieltsQuestion.create({
            data: {
              taskId: createdTask.id,
              questionNumber: question.number,
              type: question.type,
              prompt: question.prompt,
              instructions: question.instructions,
              options: question.options ?? question.headings ?? null,
              displayData: {
                rows: question.rows,
                imageData: question.imageData,
                imageAlt: question.imageAlt,
              },
              answerKey: question.answerKey,
              wordLimit: question.wordLimit,
              points: question.points,
              questionTypeTag: question.questionTypeTag,
              orderIndex: questionIndex,
            },
          })

          await db.ieltsAnswerRule.create({
            data: {
              questionId: createdQuestion.id,
              ruleKind: question.answerKey.kind,
              maxWords: question.wordLimit ?? question.answerKey.maxWords ?? null,
              acceptedAnswers: question.answerKey,
              caseSensitive: question.answerKey.caseSensitive ?? false,
              ignorePunctuation: question.answerKey.ignorePunctuation ?? true,
              notes: question.instructions,
            },
          })
        }
      }
    }

    for (const table of mock.conversionTables) {
      await db.ieltsConversionTable.create({
        data: {
          versionId: version.id,
          skill: table.skill,
          testType: table.testType === 'SHARED' ? 'NONE' : table.testType,
          tableVersion: table.version,
          conversionRows: table.rows,
          rationale: table.rationale,
          reviewer: mock.reviewer,
        },
      })
    }
  }

  for (const lesson of PHASE8_STRATEGY_LESSONS) {
    await db.ieltsStrategyLesson.upsert({
      where: { slug: lesson.slug },
      create: {
        slug: lesson.slug,
        title: lesson.title,
        skill: lesson.skill,
        testType: lesson.testType === 'SHARED' ? null : lesson.testType,
        summary: lesson.summary,
        content: {
          steps: lesson.steps,
          practice: lesson.practice,
        },
        minutes: lesson.minutes,
        sourceMetadata: lesson.sourceReferences,
        status: 'PUBLISHED',
      },
      update: {
        title: lesson.title,
        skill: lesson.skill,
        testType: lesson.testType === 'SHARED' ? null : lesson.testType,
        summary: lesson.summary,
        content: {
          steps: lesson.steps,
          practice: lesson.practice,
        },
        minutes: lesson.minutes,
        sourceMetadata: lesson.sourceReferences,
        status: 'PUBLISHED',
      },
    })
  }
}
