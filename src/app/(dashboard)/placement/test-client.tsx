'use client'

import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import type { SafePlacementQuestion } from '@/lib/placement/server'

import { finishPlacement, submitAnswer } from './actions'

type PlacementTestClientProps = {
  attemptId: string
  questions: SafePlacementQuestion[]
  answeredQuestionIds: string[]
}

export function PlacementTestClient({ attemptId, questions, answeredQuestionIds }: PlacementTestClientProps) {
  const router = useRouter()
  const answeredSet = useMemo(() => new Set(answeredQuestionIds), [answeredQuestionIds])
  const firstUnanswered = questions.findIndex((question) => !answeredSet.has(question.id))
  const [currentIndex, setCurrentIndex] = useState(firstUnanswered >= 0 ? firstUnanswered : 0)
  const [savedQuestionIds, setSavedQuestionIds] = useState(() => new Set(answeredQuestionIds))
  const [selectedOption, setSelectedOption] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const currentQuestion = questions[currentIndex]
  const answeredCount = savedQuestionIds.size
  const isComplete = questions.length > 0 && answeredCount >= questions.length
  const progress = questions.length ? Math.round((answeredCount / questions.length) * 100) : 0

  const goToFirstUnanswered = (nextSaved: Set<string>, startAt = currentIndex + 1) => {
    const nextIndex = questions.findIndex((question, index) => index >= startAt && !nextSaved.has(question.id))
    if (nextIndex >= 0) {
      setCurrentIndex(nextIndex)
      return
    }
    const wrappedIndex = questions.findIndex((question) => !nextSaved.has(question.id))
    if (wrappedIndex >= 0) setCurrentIndex(wrappedIndex)
  }

  const handleSave = () => {
    if (!currentQuestion || !selectedOption) return
    setError('')
    startTransition(async () => {
      try {
        await submitAnswer(attemptId, currentQuestion.id, selectedOption)
        const nextSaved = new Set(savedQuestionIds)
        nextSaved.add(currentQuestion.id)
        setSavedQuestionIds(nextSaved)
        setSelectedOption('')
        goToFirstUnanswered(nextSaved)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not save your answer. Check your connection and try again.')
      }
    })
  }

  const handleFinish = () => {
    setError('')
    startTransition(async () => {
      try {
        await finishPlacement(attemptId)
        router.push('/placement/result')
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not submit your placement test.')
      }
    })
  }

  if (questions.length === 0) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border bg-card p-6 text-sm text-muted-foreground">
        No published placement questions are available. Please contact support.
      </div>
    )
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_280px]">
      <section className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Progress: {progress}%</span>
            <span>{answeredCount} of {questions.length} answered</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {isComplete ? (
          <div className="rounded-2xl border bg-card p-8 text-center shadow-sm">
            <CheckCircle2 className="mx-auto h-10 w-10 text-green-600" />
            <h2 className="mt-4 text-2xl font-semibold">Ready to submit</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
              Your answers are saved. Submit now to create your CEFR skill estimates and first daily plan.
            </p>
            <Button className="mt-6" size="lg" onClick={handleFinish} disabled={isPending}>
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Submit placement
            </Button>
          </div>
        ) : (
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-primary">{currentQuestion.skill}</span>
              <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">{currentQuestion.cefrLevel}</span>
              <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
                Question {currentIndex + 1} of {questions.length}
              </span>
            </div>
            <h2 className="text-xl font-semibold leading-relaxed">{currentQuestion.question}</h2>

            <div className="mt-6 space-y-3">
              {currentQuestion.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSelectedOption(option)}
                  className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${
                    selectedOption === option
                      ? 'border-primary bg-primary/10 ring-1 ring-primary'
                      : 'hover:border-primary/60 hover:bg-muted/60'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                Answers are autosaved when you continue. Correct answers are shown only after placement is submitted.
              </p>
              <Button onClick={handleSave} disabled={!selectedOption || isPending} size="lg">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Save and continue
              </Button>
            </div>
          </div>
        )}

        {error ? (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4" />
            <span>{error}</span>
          </div>
        ) : null}
      </section>

      <aside className="rounded-2xl border bg-card p-4 shadow-sm">
        <h3 className="font-semibold">Question navigator</h3>
        <p className="mt-1 text-xs text-muted-foreground">Saved answers are protected if you leave and return.</p>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {questions.map((question, index) => {
            const saved = savedQuestionIds.has(question.id)
            return (
              <button
                key={question.id}
                type="button"
                onClick={() => {
                  setCurrentIndex(index)
                  setSelectedOption('')
                }}
                className={`h-10 rounded-lg border text-sm font-semibold ${
                  index === currentIndex
                    ? 'border-primary bg-primary text-primary-foreground'
                    : saved
                      ? 'border-green-200 bg-green-50 text-green-700'
                      : 'hover:bg-muted'
                }`}
                aria-label={`Question ${index + 1}${saved ? ', answered' : ', unanswered'}`}
              >
                {index + 1}
              </button>
            )
          })}
        </div>
        <div className="mt-4 space-y-2 text-xs text-muted-foreground">
          <p><span className="font-semibold text-foreground">{questions.length - answeredCount}</span> unanswered</p>
          <p>This diagnostic is an unofficial FluentPath practice estimate.</p>
        </div>
      </aside>
    </div>
  )
}
