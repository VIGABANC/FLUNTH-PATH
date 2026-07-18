import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import LessonViewer from "./lesson-viewer"
import { ensureGrammarAcademyCurriculum } from "@/lib/grammar/server"

export const dynamic = "force-dynamic"

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  await ensureGrammarAcademyCurriculum()
  const { slug } = await params
  const lesson = await prisma.grammarLesson.findUnique({
    where: { slug },
    include: {
      sections: {
        orderBy: { orderIndex: 'asc' }
      },
      exercises: {
        orderBy: { orderIndex: 'asc' },
        include: {
          questions: {
            orderBy: { orderIndex: 'asc' },
            include: {
              options: { orderBy: { orderIndex: 'asc' } },
              acceptedAnswers: true
            }
          }
        }
      },
      concepts: {
        include: { concept: true },
      },
      contentSources: true,
      versions: {
        orderBy: { version: 'desc' },
        take: 1,
      },
    }
  })

  if (!lesson || lesson.contentStatus !== 'PUBLISHED') {
    notFound()
  }

  const safeLesson = {
    ...lesson,
    exercises: lesson.exercises.map((exercise) => ({
      ...exercise,
      questions: exercise.questions.map((question) => ({
        ...question,
        options: question.options.map((option) => ({
          id: option.id,
          text: option.text,
          orderIndex: option.orderIndex,
          questionId: option.questionId,
        })),
        acceptedAnswers: [],
      })),
    })),
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4">
      <LessonViewer lesson={safeLesson} />
    </div>
  )
}
