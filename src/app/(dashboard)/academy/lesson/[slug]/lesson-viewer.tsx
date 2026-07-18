"use client"

import { useState } from "react"
import { SectionBlock } from "@/components/grammar/section-block"
import { ExerciseRenderer, ExerciseResult } from "@/components/grammar/exercise-renderer"
import { AiTutorPanel } from "@/components/grammar/ai-tutor-panel"
import { Button } from "@/components/ui/button"
import { ChevronRight, ChevronLeft, Flag, CheckCircle2 } from "lucide-react"
import AcademySessionSummary from "@/components/academy/AcademySessionSummary"

type ElementType = any;

export default function LessonViewer({ lesson }: { lesson: ElementType }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [results, setResults] = useState<Record<string, ExerciseResult>>({})
  const [submitting, setSubmitting] = useState(false)
  const [mastered, setMastered] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [completionScore, setCompletionScore] = useState<number | null>(null)
  const [nextReviewAt, setNextReviewAt] = useState<string | null>(null)
  const [showSummary, setShowSummary] = useState(true)

  // Merge sections and exercises into a single timeline for the lesson
  // The exact order should be strictly determined by `orderIndex`.
  const elements = [
    ...(lesson.sections || []).map((s: ElementType) => ({ ...s, elementType: 'SECTION' })),
    ...(lesson.exercises || []).map((e: ElementType) => ({ ...e, elementType: 'EXERCISE' }))
  ].sort((a, b) => a.orderIndex - b.orderIndex)

  const handleAnswer = (questionId: string, result: ExerciseResult) => {
    setResults(prev => ({ ...prev, [questionId]: result }))
  }

  const handleNext = async () => {
    if (currentStep < elements.length - 1) {
      setCurrentStep(curr => curr + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      // Finish lesson
      await completeLesson()
    }
  }

  const completeLesson = async () => {
    setSubmitting(true)

    // Calculate checkpoint score
    const checkpointExercises = elements.filter(el => el.elementType === 'EXERCISE' && el.block === 'CHECKPOINT')
    let totalScore = 0
    let totalQuestions = 0

    checkpointExercises.forEach(ex => {
      ex.questions?.forEach((q: ElementType) => {
        totalQuestions++
        if (results[q.id]?.isCorrect) {
          totalScore++
        }
      })
    })

    const scorePercentage = totalQuestions > 0 ? (totalScore / totalQuestions) * 100 : 100
    try {
      const res = await fetch(`/api/academy/lesson/${lesson.slug}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ results })
      })
      if (res.ok) {
        const data = await res.json()
        setMastered(Boolean(data.mastered))
        setCompletionScore(Number(data.score ?? scorePercentage))
        setNextReviewAt(data.nextReviewAt ?? null)
        setCompleted(true)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSubmitting(false)
    }
  }

  if (elements.length === 0) {
    return <div className="p-8 text-center text-muted-foreground">Lesson content is empty.</div>
  }

  const currentElement = elements[currentStep]
  const isCheckpoint = currentElement.elementType === 'EXERCISE' && currentElement.block === 'CHECKPOINT'

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-32">

      {/* Header */}
      <header className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
            {lesson.cefrLevel}
          </div>
          <div className="text-sm text-muted-foreground font-medium">
            Step {currentStep + 1} of {elements.length}
          </div>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{lesson.title}</h1>
        <p className="text-muted-foreground">{lesson.learningObjective}</p>
      </header>

      {/* Progress Bar */}
      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${((currentStep + 1) / elements.length) * 100}%` }}
        />
      </div>

      {/* Main Content Area */}
      <main className="min-h-[400px]">
        {completed ? (
          <div className="flex flex-col items-center justify-center p-12 text-center space-y-6 border rounded-2xl bg-card">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center ${
              mastered ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
            }`}>
              {mastered ? <CheckCircle2 className="w-10 h-10" /> : <Flag className="w-10 h-10" />}
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">{mastered ? 'Lesson Mastered!' : 'Lesson Practised'}</h2>
              <p className="text-muted-foreground">
                Checkpoint score: {completionScore ?? 0}%. {mastered ? 'Great work.' : 'Review the feedback, then try the checkpoint again.'}
              </p>
              {nextReviewAt && (
                <p className="text-xs text-muted-foreground">Next review: {new Date(nextReviewAt).toLocaleDateString()}</p>
              )}
            </div>

            {showSummary && lesson.concepts?.length > 0 && (
              <div className="w-full text-left">
                <AcademySessionSummary
                  concepts={lesson.concepts.map((lc: any) => lc.concept)}
                  lessonSlug={lesson.slug}
                  cefrLevel={lesson.cefrLevel}
                  onClose={() => setShowSummary(false)}
                />
              </div>
            )}

            <Button onClick={() => window.location.href = '/academy'} size="lg">
              Return to Academy
            </Button>
          </div>
        ) : (
          <div key={currentElement.id} className="animate-in fade-in slide-in-from-right-4 duration-300">
            {currentElement.elementType === 'SECTION' ? (
              <SectionBlock type={currentElement.type} title={currentElement.title} content={currentElement.content} />
            ) : (
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-primary font-semibold border-b pb-2">
                  <Flag className="w-5 h-5" />
                  <span className="capitalize">{currentElement.block.replace('_', ' ')} Exercise</span>
                </div>
                {currentElement.hint && (
                  <div className="text-sm bg-muted/50 p-3 rounded-lg border text-muted-foreground">
                    💡 <strong>Hint:</strong> {currentElement.hint}
                  </div>
                )}
                {currentElement.questions?.map((q: ElementType, i: number) => (
                  <div key={q.id} className="border-b border-dashed pb-8 last:border-0">
                    <div className="font-medium text-xs text-muted-foreground mb-4 uppercase tracking-wider">
                      Question {i + 1}
                    </div>
                    <ExerciseRenderer
                      exerciseType={currentElement.type}
                      question={q}
                      onAnswer={(res) => handleAnswer(q.id, res)}
                      lessonSlug={lesson.slug}
                      cefrLevel={lesson.cefrLevel}
                      disabled={!!results[q.id]} // lock after answering
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer Navigation */}
      {!mastered && (
        <div className="flex items-center justify-between pt-8 border-t">
          <Button
            variant="ghost"
            onClick={() => setCurrentStep(c => Math.max(0, c - 1))}
            disabled={currentStep === 0 || submitting}
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>

          <Button
            onClick={handleNext}
            disabled={submitting}
            className="px-8"
          >
            {currentStep === elements.length - 1 ? (
              submitting ? 'Submitting...' : 'Finish Lesson'
            ) : (
              <>Next Step <ChevronRight className="w-4 h-4 ml-2" /></>
            )}
          </Button>
        </div>
      )}

      {/* Floating AI Tutor */}
      <AiTutorPanel
        lessonTitle={lesson.title}
        cefrLevel={lesson.cefrLevel}
        isGradedCheckpoint={isCheckpoint}
      />

      <footer className="rounded-xl border bg-card p-4 text-xs text-muted-foreground">
        <div>Content version: {lesson.contentVersion}</div>
        {lesson.contentSources?.length ? (
          <div className="mt-1">
            Editorial references: {lesson.contentSources.map((source: any) => `${source.label} (${source.rightsStatus})`).join(', ')}
          </div>
        ) : null}
      </footer>
    </div>
  )
}
