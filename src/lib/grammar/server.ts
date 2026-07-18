import { ContentStatus, type CefrLevel, type Prisma } from '@prisma/client'

import prisma from '@/lib/prisma'

import { allGrammarLessons, GRAMMAR_CURRICULUM, PILOT_GRAMMAR_CONTENT } from './content'

const LEVEL_ORDER: CefrLevel[] = ['A1', 'A2', 'B1', 'B2']

export async function ensureGrammarAcademyCurriculum() {
  for (const level of LEVEL_ORDER) {
    const course = await prisma.grammarCourse.upsert({
      where: { slug: `${level.toLowerCase()}-grammar` },
      create: {
        cefrLevel: level,
        title: `${level} Grammar`,
        slug: `${level.toLowerCase()}-grammar`,
        description: `Complete ${level} grammar course with ordered, versioned lessons.`,
        orderIndex: LEVEL_ORDER.indexOf(level),
      },
      update: {
        title: `${level} Grammar`,
        description: `Complete ${level} grammar course with ordered, versioned lessons.`,
        orderIndex: LEVEL_ORDER.indexOf(level),
      },
    })

    const module = await upsertDefaultModule(course.id, `${level} Grammar Lessons`)
    const lessons = GRAMMAR_CURRICULUM[level]

    for (const lessonMeta of lessons) {
      const pilotContent = PILOT_GRAMMAR_CONTENT[lessonMeta.slug]
      const status = pilotContent ? ContentStatus.PUBLISHED : ContentStatus.DRAFT
      const lesson = await prisma.grammarLesson.upsert({
        where: { slug: lessonMeta.slug },
        create: {
          moduleId: module.id,
          cefrLevel: level,
          title: lessonMeta.title,
          slug: lessonMeta.slug,
          learningObjective: lessonMeta.objective,
          grammarProfileNotes: `Validated against CEFR ${level} scope with reference-only editorial sources.`,
          estimatedMinutes: pilotContent ? 20 : 15,
          orderIndex: lessonMeta.orderIndex,
          contentStatus: status,
          contentVersion: 1,
        },
        update: {
          moduleId: module.id,
          title: lessonMeta.title,
          learningObjective: lessonMeta.objective,
          grammarProfileNotes: `Validated against CEFR ${level} scope with reference-only editorial sources.`,
          estimatedMinutes: pilotContent ? 20 : 15,
          orderIndex: lessonMeta.orderIndex,
          contentStatus: status,
          contentVersion: 1,
        },
      })

      if (pilotContent) {
        await ensurePilotLessonContent(lesson.id, lesson.slug)
      }
    }
  }

  await ensurePrerequisites()
  await ensureGrammarPrompts()
}

async function upsertDefaultModule(courseId: string, title: string) {
  const existing = await prisma.grammarModule.findFirst({ where: { courseId, orderIndex: 0 } })
  if (existing) {
    return prisma.grammarModule.update({ where: { id: existing.id }, data: { title } })
  }
  return prisma.grammarModule.create({ data: { courseId, title, orderIndex: 0 } })
}

async function ensurePilotLessonContent(lessonId: string, slug: string) {
  const content = PILOT_GRAMMAR_CONTENT[slug]
  if (!content) return

  const existingSections = await prisma.lessonSection.count({ where: { lessonId } })
  if (existingSections === 0) {
    for (const [index, section] of content.sections.entries()) {
      await prisma.lessonSection.create({
        data: {
          lessonId,
          type: section.type,
          title: section.title,
          content: section.content as Prisma.InputJsonValue,
          orderIndex: index * 10,
        },
      })
    }
  }

  const existingExercises = await prisma.exerciseTemplate.count({ where: { lessonId } })
  if (existingExercises === 0) {
    for (const [exerciseIndex, exercise] of content.exercises.entries()) {
      const template = await prisma.exerciseTemplate.create({
        data: {
          lessonId,
          type: exercise.type,
          block: exercise.block,
          orderIndex: 100 + exerciseIndex * 10,
          hint: exercise.hint,
          isGraded: exercise.block !== 'FREE_PRODUCTION',
        },
      })

      for (const [questionIndex, questionData] of exercise.questions.entries()) {
        const question = await prisma.question.create({
          data: {
            exerciseId: template.id,
            prompt: questionData.prompt,
            cefrLevel: questionData.cefrLevel,
            explanation: questionData.explanation,
            orderIndex: questionIndex,
          },
        })

        for (const [optionIndex, option] of questionData.options?.entries() ?? []) {
          await prisma.answerOption.create({
            data: {
              questionId: question.id,
              text: option.text,
              isCorrect: option.isCorrect,
              orderIndex: optionIndex,
            },
          })
        }

        for (const answerText of questionData.accepted ?? []) {
          await prisma.acceptableAnswer.create({
            data: {
              questionId: question.id,
              answerText,
              caseSensitive: false,
            },
          })
        }
      }
    }
  }

  for (const concept of content.concepts) {
    const record = await prisma.grammarConcept.upsert({
      where: { name: concept.name },
      create: concept,
      update: {
        description: concept.description,
        cefrLevel: concept.cefrLevel,
      },
    })
    await prisma.grammarLessonConcept.upsert({
      where: { lessonId_conceptId: { lessonId, conceptId: record.id } },
      create: { lessonId, conceptId: record.id },
      update: {},
    })
  }

  for (const source of content.sources) {
    const exists = await prisma.contentSource.findFirst({ where: { lessonId, label: source.label } })
    if (!exists) {
      await prisma.contentSource.create({
        data: {
          lessonId,
          label: source.label,
          url: source.url,
          publisher: source.publisher,
          purpose: 'Grammar research and lesson validation',
          rightsStatus: 'REFERENCE_ONLY',
          accessedAt: new Date('2026-06-28T00:00:00.000Z'),
        },
      })
    }
  }

  const reviewExists = await prisma.contentReview.findFirst({
    where: { lessonId, reviewerId: 'system-phase3', status: ContentStatus.PUBLISHED },
  })
  if (!reviewExists) {
    await prisma.contentReview.create({
      data: {
      lessonId,
      reviewerId: 'system-phase3',
      status: ContentStatus.PUBLISHED,
      notes: 'Reviewed Phase 3 pilot lesson with original FluentPath wording and reference-only source metadata.',
      },
    })
  }

  const snapshot = {
    slug,
    contentVersion: 1,
    lesson: allGrammarLessons().find((lesson) => lesson.slug === slug),
    sections: content.sections,
    exercises: content.exercises,
    sources: content.sources,
    concepts: content.concepts,
  }

  await prisma.grammarLessonVersion.upsert({
    where: { lessonId_version: { lessonId, version: 1 } },
    create: {
      lessonId,
      version: 1,
      snapshot: snapshot as Prisma.InputJsonValue,
    },
    update: {
      snapshot: snapshot as Prisma.InputJsonValue,
    },
  })
}

async function ensurePrerequisites() {
  const pilotSlugs = Object.keys(PILOT_GRAMMAR_CONTENT)
  for (let index = 1; index < pilotSlugs.length; index += 1) {
    const [lesson, prerequisite] = await Promise.all([
      prisma.grammarLesson.findUnique({ where: { slug: pilotSlugs[index] } }),
      prisma.grammarLesson.findUnique({ where: { slug: pilotSlugs[index - 1] } }),
    ])
    if (lesson && prerequisite) {
      await prisma.grammarPrerequisite.upsert({
        where: { lessonId_prerequisiteId: { lessonId: lesson.id, prerequisiteId: prerequisite.id } },
        create: { lessonId: lesson.id, prerequisiteId: prerequisite.id },
        update: {},
      })
    }
  }
}

async function ensureGrammarPrompts() {
  await prisma.aiPromptVersion.upsert({
    where: { purpose: 'GRAMMAR_FEEDBACK' },
    create: {
      purpose: 'GRAMMAR_FEEDBACK',
      version: 1,
      active: true,
      prompt: 'Return structured CEFR-safe feedback for open grammar production. Never reveal fixed-answer keys.',
    },
    update: { active: true },
  })

  await prisma.aiPromptVersion.upsert({
    where: { purpose: 'TUTOR_RESPONSE' },
    create: {
      purpose: 'TUTOR_RESPONSE',
      version: 1,
      active: true,
      prompt: 'Explain the current grammar lesson using controlled context. In graded checkpoints, explain rules without revealing answers.',
    },
    update: { active: true },
  })
}
