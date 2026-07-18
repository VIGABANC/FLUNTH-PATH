'use client'

import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Headphones, Loader2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AccessibleAudioPlayer } from './AccessibleAudioPlayer'

type Question = {
  id: string
  type: string
  prompt: string
  instructions?: string | null
  options?: any
  wordLimit?: number | null
  points: number
}

type Activity = {
  slug: string
  title: string
  cefrLevel: string
  description: string
  currentVersion: {
    id: string
    audioAssetId: string
    transcript: string
    transcriptSegments: Array<{ id: string; startMs: number; endMs: number; text: string; speakerLabel?: string | null }>
    questions: Question[]
  }
}

function inputValueFor(type: string, value: unknown, index?: number) {
  if (type === 'ordered' && Array.isArray(value)) return String(value[index ?? 0] ?? '')
  if (typeof value === 'string') return value
  return ''
}

export function ListeningActivityViewer({ slug }: { slug: string }) {
  const [activity, setActivity] = useState<Activity | null>(null)
  const [attemptId, setAttemptId] = useState('')
  const [answers, setAnswers] = useState<Record<string, unknown>>({})
  const [results, setResults] = useState<Record<string, { isCorrect: boolean; feedback: string }>>({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState<{ percentage: number | null; earned: number; max: number } | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const detailRes = await fetch(`/api/listening/activities/${slug}`)
        const detail = await detailRes.json()
        if (!detailRes.ok) throw new Error(detail.error ?? 'Could not load activity.')
        const startRes = await fetch('/api/listening/attempt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'start', activitySlug: slug }),
        })
        const start = await startRes.json()
        if (!startRes.ok) throw new Error(start.error ?? 'Could not start attempt.')
        if (!cancelled) {
          setActivity(detail.activity)
          setAttemptId(start.attempt.id)
        }
      } catch (err: any) {
        if (!cancelled) setError(err.message ?? 'Could not load listening activity.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => { cancelled = true }
  }, [slug])

  const questions = activity?.currentVersion.questions ?? []
  const answeredCount = useMemo(() => Object.keys(results).length, [results])

  async function submitAnswer(question: Question) {
    if (!attemptId) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/listening/attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'answer',
          attemptId,
          questionId: question.id,
          userAnswer: answers[question.id] ?? '',
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not score answer.')
      setResults(prev => ({ ...prev, [question.id]: { isCorrect: data.isCorrect, feedback: data.feedback } }))
    } catch (err: any) {
      setError(err.message ?? 'Could not score answer.')
    } finally {
      setSubmitting(false)
    }
  }

  async function finish() {
    setSubmitting(true)
    try {
      const res = await fetch('/api/listening/attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'finish', attemptId, activeSeconds: 0 }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not finish attempt.')
      setSummary(data.score)
    } catch (err: any) {
      setError(err.message ?? 'Could not finish attempt.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading Listening Lab...</div>
  if (error) return <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive" role="alert">{error}</div>
  if (!activity) return null

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-primary">
          <Headphones className="h-4 w-4" />
          {activity.cefrLevel} Listening Lab
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{activity.title}</h1>
        <p className="max-w-3xl text-muted-foreground">{activity.description}</p>
      </header>

      <AccessibleAudioPlayer assetId={activity.currentVersion.audioAssetId} segments={activity.currentVersion.transcriptSegments} />

      <section className="space-y-4" aria-label="Listening exercises">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Exercises</h2>
          <span className="text-sm text-muted-foreground">{answeredCount}/{questions.length} answered</span>
        </div>

        {questions.map((question, index) => {
          const result = results[question.id]
          const options = Array.isArray(question.options) ? question.options : []
          const isBlankSet = question.type === 'MISSING_WORDS' || question.type === 'NOTE_COMPLETION' || question.type === 'FORM_COMPLETION' || question.type === 'SENTENCE_COMPLETION'
          return (
            <article key={question.id} className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Question {index + 1} · {question.type.replaceAll('_', ' ')}</p>
                  <h3 className="mt-1 font-semibold">{question.prompt}</h3>
                  {question.instructions && <p className="mt-1 text-sm text-muted-foreground">{question.instructions}</p>}
                </div>
                {result && (result.isCorrect ? <CheckCircle2 className="h-5 w-5 text-success" /> : <XCircle className="h-5 w-5 text-destructive" />)}
              </div>

              {options.length > 0 ? (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {options.map((option: any) => (
                    <label key={option.value ?? option.id ?? option.text} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:border-primary/40">
                      <input
                        type={question.type === 'SPEAKER_MATCHING' ? 'checkbox' : 'radio'}
                        name={question.id}
                        value={option.value ?? option.text}
                        onChange={event => setAnswers(prev => ({ ...prev, [question.id]: event.target.value }))}
                      />
                      {option.label ?? option.text}
                    </label>
                  ))}
                </div>
              ) : isBlankSet ? (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {Array.from({ length: Number((question.options as any)?.blankCount ?? 2) }).map((_, blankIndex) => (
                    <input
                      key={blankIndex}
                      className="min-h-11 rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      placeholder={`Blank ${blankIndex + 1}`}
                      value={inputValueFor('ordered', answers[question.id], blankIndex)}
                      onChange={event => {
                        const current = Array.isArray(answers[question.id]) ? [...answers[question.id] as string[]] : []
                        current[blankIndex] = event.target.value
                        setAnswers(prev => ({ ...prev, [question.id]: current }))
                      }}
                    />
                  ))}
                </div>
              ) : (
                <input
                  className="mt-4 min-h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder={question.wordLimit ? `Maximum ${question.wordLimit} words` : 'Type your answer'}
                  value={inputValueFor('text', answers[question.id])}
                  onChange={event => setAnswers(prev => ({ ...prev, [question.id]: event.target.value }))}
                />
              )}

              <div className="mt-4 flex items-center gap-3">
                <Button type="button" onClick={() => submitAnswer(question)} disabled={submitting || !!result}>
                  Check answer
                </Button>
                {result && <p className={`text-sm ${result.isCorrect ? 'text-success' : 'text-muted-foreground'}`}>{result.feedback}</p>}
              </div>
            </article>
          )
        })}

        <Button type="button" onClick={finish} disabled={submitting || answeredCount < questions.length}>
          Finish listening practice
        </Button>
        {summary && (
          <div className="rounded-lg border border-success/30 bg-success/10 p-4 text-sm text-success" role="status">
            Score: {summary.percentage}% ({summary.earned}/{summary.max} points)
          </div>
        )}
      </section>
    </div>
  )
}
