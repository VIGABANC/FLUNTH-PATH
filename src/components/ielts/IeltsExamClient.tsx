'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Clock, Flag, Save, ShieldOff, WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { QuestionRenderer } from './QuestionRenderer'
import type { IeltsAttemptResponse, IeltsMockResult, IeltsMockVersion } from '@/lib/ielts/types'

type Attempt = {
  id: string
  expiresAt: string
  lastAutosavedAt?: string
  status: string
}

export function IeltsExamClient({ slug }: { slug: string }) {
  const [mock, setMock] = useState<IeltsMockVersion | null>(null)
  const [attempt, setAttempt] = useState<Attempt | null>(null)
  const [responses, setResponses] = useState<Record<string, unknown>>({})
  const [flagged, setFlagged] = useState<string[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [error, setError] = useState('')
  const [offline, setOffline] = useState(false)
  const [pendingAutosave, setPendingAutosave] = useState(false)
  const [result, setResult] = useState<IeltsMockResult | null>(null)
  const submitted = useRef(false)

  const questions = useMemo(() => mock?.sections.flatMap(section => section.questions) ?? [], [mock])
  const activeQuestion = questions[activeIndex]
  const unansweredCount = questions.filter(question => {
    const value = responses[question.id]
    if (value && typeof value === 'object') return Object.values(value as Record<string, unknown>).some(Boolean) ? false : true
    return value === undefined || value === ''
  }).length

  useEffect(() => {
    let cancelled = false
    fetch('/api/ielts/attempts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mockSlug: slug, mode: 'full_mock', lockedExamMode: true }),
    })
      .then(async res => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error ?? 'Could not start IELTS exam mode.')
        if (!cancelled) {
          setMock(data.mock)
          setAttempt(data.attempt)
          setResponses(Object.fromEntries((data.attempt.responses ?? []).map((response: IeltsAttemptResponse) => [response.questionId, response.value])))
          setFlagged(data.attempt.flaggedQuestionIds ?? [])
          const restoredIndex = Number(data.attempt.clientState?.activeIndex ?? 0)
          if (Number.isInteger(restoredIndex) && restoredIndex >= 0) setActiveIndex(restoredIndex)
          setSecondsLeft(Math.max(0, Math.floor((new Date(data.attempt.expiresAt).getTime() - Date.now()) / 1000)))
        }
      })
      .catch((err: Error) => { if (!cancelled) setError(err.message) })
    return () => { cancelled = true }
  }, [slug])

  const responsePayload = useCallback((): IeltsAttemptResponse[] => {
    return Object.entries(responses).map(([questionId, value]) => ({
      questionId,
      value,
      flagged: flagged.includes(questionId),
    }))
  }, [responses, flagged])

  const autosave = useCallback(async (networkEvent?: { type: string; detail?: string }) => {
    if (!attempt || submitted.current) return
    try {
      const res = await fetch(`/api/ielts/attempts/${attempt.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          responses: responsePayload(),
          flaggedQuestionIds: flagged,
          networkEvent,
          clientState: { activeIndex, secondsLeft },
        }),
      })
      if (!res.ok) throw new Error('Autosave failed')
      const data = await res.json()
      setAttempt(data.attempt)
      setPendingAutosave(false)
      setOffline(false)
    } catch {
      setPendingAutosave(true)
      setOffline(true)
    }
  }, [activeIndex, attempt, flagged, responsePayload, secondsLeft])

  const submit = useCallback(async (expired = false) => {
    if (!attempt || submitted.current) return
    submitted.current = true
    try {
      const res = await fetch(`/api/ielts/attempts/${attempt.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          responses: responsePayload(),
          flaggedQuestionIds: flagged,
          networkEvent: expired ? { type: 'timer_expired' } : undefined,
          elapsedSecondsBySkill: {
            LISTENING: 30 * 60,
            READING: 60 * 60,
          },
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Submission failed.')
      setResult(data.result)
      setAttempt(data.attempt)
      setError('')
    } catch (err: any) {
      submitted.current = false
      setError(err.message ?? 'Submission failed. Your latest answers remain in the browser for retry.')
    }
  }, [attempt, flagged, responsePayload])

  useEffect(() => {
    if (!attempt || result) return
    const timer = window.setInterval(() => {
      setSecondsLeft(current => {
        if (current <= 1) {
          window.clearInterval(timer)
          submit(true)
          return 0
        }
        return current - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [attempt, result, submit])

  useEffect(() => {
    if (!attempt || result) return
    const timer = window.setInterval(() => autosave(), 10000)
    return () => window.clearInterval(timer)
  }, [attempt, autosave, result])

  useEffect(() => {
    const onOnline = () => {
      setOffline(false)
      if (pendingAutosave) autosave({ type: 'network_recovered', detail: 'Browser returned online.' })
    }
    const onOffline = () => {
      setOffline(true)
      autosave({ type: 'network_interrupted', detail: 'Browser reported offline.' })
    }
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [autosave, pendingAutosave])

  async function testBlockedAssistance() {
    if (!attempt) return
    const res = await fetch('/api/ielts/assist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ attemptId: attempt.id, tool: 'dictionary' }),
    })
    if (res.status === 403) setError('Assistance check passed: Tutor, translation, dictionary, grammar correction and answer feedback are blocked.')
  }

  function setAnswer(questionId: string, value: unknown) {
    setResponses(current => ({ ...current, [questionId]: value }))
  }

  function toggleFlag(questionId: string) {
    setFlagged(current => current.includes(questionId) ? current.filter(id => id !== questionId) : [...current, questionId])
  }

  if (error && !mock) return <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">{error}</div>
  if (!mock || !attempt) return <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">Starting locked IELTS exam mode...</div>

  if (result) {
    return (
      <div className="mx-auto max-w-5xl space-y-5 pb-16">
        <div className="rounded-lg border border-border bg-card p-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-success" />
            <div>
              <h1 className="text-2xl font-bold">Mock submitted</h1>
              <p className="text-sm text-muted-foreground">{result.unofficialNotice}</p>
            </div>
          </div>
        </div>
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {result.sectionEstimate.map(skill => (
            <div key={skill.skill} className="rounded-lg border border-border bg-card p-5">
              <p className="text-sm text-muted-foreground">{skill.skill}</p>
              <p className="mt-2 text-2xl font-bold">{skill.bandEstimate ?? 'Pending'}</p>
              <p className="mt-1 text-xs text-muted-foreground">{skill.status} - confidence {skill.confidence}</p>
            </div>
          ))}
        </section>
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="font-semibold">Overall mock estimate</h2>
          <p className="mt-2 text-3xl font-bold">{result.overallBandEstimate ?? 'Incomplete'}</p>
          <p className="mt-2 text-sm text-muted-foreground">{result.overallArithmetic ?? 'Overall is not calculated until all four skills are complete.'}</p>
          <p className="mt-4 text-sm">IELTS Readiness Score: <strong>{result.readinessScore}/100</strong></p>
        </div>
        <Link href="/ielts"><Button>Return to IELTS Centre</Button></Link>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex bg-background text-foreground">
      <aside className="hidden w-72 border-r border-border bg-card p-4 lg:block">
        <h1 className="font-bold">{mock.title}</h1>
        <p className="mt-1 text-xs text-muted-foreground">Locked practice mode. Browser extensions cannot be fully controlled.</p>
        <div className="mt-4 rounded-lg bg-muted p-3">
          <div className="flex items-center gap-2 text-sm font-semibold"><Clock className="h-4 w-4" /> {formatTime(secondsLeft)}</div>
          <p className="mt-1 text-xs text-muted-foreground">{unansweredCount} unanswered - {flagged.length} flagged</p>
        </div>
        <div className="mt-4 grid grid-cols-5 gap-2">
          {questions.map((question, index) => {
            const answered = responses[question.id] !== undefined && responses[question.id] !== ''
            const isFlagged = flagged.includes(question.id)
            return (
              <button
                key={question.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Question ${question.number}${answered ? ', answered' : ', unanswered'}${isFlagged ? ', flagged' : ''}`}
                className={`min-h-10 rounded-md border text-sm font-semibold ${index === activeIndex ? 'border-primary bg-primary text-primary-foreground' : answered ? 'border-success bg-success/10' : 'border-border bg-background'} ${isFlagged ? 'ring-2 ring-accent' : ''}`}
              >
                {question.number}
              </button>
            )
          })}
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">No Tutor - No translation - No dictionary - No feedback</p>
            <h2 className="font-semibold">{activeQuestion?.skill}: Question {activeQuestion?.number}</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {offline && <span className="inline-flex items-center gap-1 rounded-md bg-destructive/10 px-2 py-1 text-xs font-semibold text-destructive"><WifiOff className="h-3 w-3" /> Recovering autosave</span>}
            <span className="rounded-md bg-muted px-2 py-1 text-sm font-semibold">{formatTime(secondsLeft)}</span>
            <Button type="button" variant="outline" onClick={() => autosave()}><Save className="mr-2 h-4 w-4" /> Autosave</Button>
            <Button type="button" variant="outline" onClick={testBlockedAssistance}><ShieldOff className="mr-2 h-4 w-4" /> Check blocked tools</Button>
            <Button type="button" onClick={() => submit(false)}>Submit</Button>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-4 lg:p-6">
          {error && <div className="mb-4 rounded-lg border border-accent/30 bg-accent/10 p-3 text-sm" role="alert"><AlertTriangle className="mr-2 inline h-4 w-4" />{error}</div>}
          <section className="mx-auto max-w-4xl space-y-5">
            <div className="rounded-lg border border-border bg-card p-5">
              <h3 className="font-semibold">Section instructions</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {mock.sections.find(section => section.skill === activeQuestion?.skill)?.instructions}
              </p>
            </div>
            {activeQuestion && (
              <div className="rounded-lg border border-border bg-card p-5">
                <QuestionRenderer
                  question={activeQuestion}
                  value={responses[activeQuestion.id]}
                  onChange={value => setAnswer(activeQuestion.id, value)}
                />
                <div className="mt-5 flex flex-wrap justify-between gap-2 border-t border-border pt-4">
                  <Button type="button" variant="outline" onClick={() => toggleFlag(activeQuestion.id)}>
                    <Flag className="mr-2 h-4 w-4" />
                    {flagged.includes(activeQuestion.id) ? 'Unflag' : 'Flag'}
                  </Button>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" disabled={activeIndex === 0} onClick={() => setActiveIndex(index => Math.max(0, index - 1))}>Previous</Button>
                    <Button type="button" disabled={activeIndex === questions.length - 1} onClick={() => setActiveIndex(index => Math.min(questions.length - 1, index + 1))}>Next</Button>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
