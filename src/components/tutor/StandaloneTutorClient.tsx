'use client'

import { Brain, Lock, RefreshCw, Send, ShieldCheck, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import type { TutorMode, TutorReply } from '@/lib/analytics/types'

const modes: Array<{ value: TutorMode; label: string }> = [
  { value: 'EXPLAIN_GRAMMAR', label: 'Explain grammar' },
  { value: 'COMPARE_STRUCTURES', label: 'Compare structures' },
  { value: 'GIVE_EXAMPLES', label: 'Give examples' },
  { value: 'GENERATE_PRACTICE', label: 'Generate practice' },
  { value: 'QUIZ', label: 'Quiz me' },
  { value: 'CORRECT_SENTENCE', label: 'Correct sentence' },
  { value: 'REVIEW_MISTAKES', label: 'Review mistakes' },
  { value: 'EXPLAIN_DASHBOARD_INSIGHT', label: 'Explain insight' },
  { value: 'PLAN_STUDY_SESSION', label: 'Add to daily plan' },
]

type TutorTurn = {
  id: string
  question: string
  reply: TutorReply & { promptVersion: string; provider: string; tokenEstimate: number; costEstimate: number }
}

export function StandaloneTutorClient() {
  const [mode, setMode] = useState<TutorMode>('EXPLAIN_GRAMMAR')
  const [message, setMessage] = useState('Explain why articles are hard in IELTS reading answers.')
  const [lockedTest, setLockedTest] = useState(false)
  const [threadId, setThreadId] = useState<string | null>(null)
  const [turns, setTurns] = useState<TutorTurn[]>([])
  const [threads, setThreads] = useState<Array<{ id: string; title: string; summary: string; updatedAt: string }>>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function send() {
    if (!message.trim()) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/tutor/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ threadId, mode, message, lockedTest }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Tutor request failed.')
      setThreadId(data.threadId)
      setTurns(current => [...current, { id: crypto.randomUUID(), question: message, reply: data.reply }])
      setMessage('')
      loadHistory()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tutor request failed.')
    } finally {
      setLoading(false)
    }
  }

  async function loadHistory() {
    const res = await fetch('/api/tutor/history', { cache: 'no-store' })
    if (res.ok) {
      const data = await res.json()
      setThreads(data.threads ?? [])
    }
  }

  async function deleteHistory() {
    await fetch('/api/tutor/history', { method: 'DELETE' })
    setThreadId(null)
    setTurns([])
    loadHistory()
  }

  useEffect(() => {
    loadHistory()
  }, [])

  return (
    <div className="grid gap-5 xl:grid-cols-[0.72fr_1.28fr]">
      <aside className="space-y-4">
        <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Contextual AI Tutor</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Standalone Tutor</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            The Tutor can explain, compare, quiz, correct sentences, review mistakes, explain dashboard insights and add activities to the daily plan using controlled context only.
          </p>
        </section>

        <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <h2 className="flex items-center gap-2 font-semibold">
            <ShieldCheck className="h-4 w-4 text-success" />
            Privacy controls
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Only level, goals, selected lesson, approved weak spots and preference flags are sent.</li>
            <li>Locked-test answers, unrelated personal data and private recordings are excluded.</li>
            <li>FluentPath does not claim official IELTS or CEFR scores.</li>
          </ul>
          <Button className="mt-4 w-full" variant="outline" onClick={deleteHistory}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete tutor history
          </Button>
        </section>

        <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <h2 className="font-semibold">Conversation summaries</h2>
          <div className="mt-3 grid gap-2">
            {threads.length ? threads.map(thread => (
              <button
                type="button"
                key={thread.id}
                onClick={() => setThreadId(thread.id)}
                className={`cursor-pointer rounded-md border p-3 text-left text-sm transition-colors ${threadId === thread.id ? 'border-primary bg-primary/5' : 'border-border bg-background hover:bg-muted'}`}
              >
                <div className="font-medium">{thread.title}</div>
                <div className="mt-1 text-xs text-muted-foreground">{thread.summary}</div>
              </button>
            )) : <p className="text-sm text-muted-foreground">No tutor history yet.</p>}
          </div>
        </section>
      </aside>

      <main className="space-y-4">
        <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <div className="grid gap-3 lg:grid-cols-[220px_1fr_auto]">
            <label className="grid gap-1 text-sm font-medium">
              Tutor mode
              <select
                value={mode}
                onChange={event => setMode(event.target.value as TutorMode)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {modes.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Message
              <textarea
                value={message}
                onChange={event => setMessage(event.target.value)}
                rows={4}
                maxLength={4000}
                className="min-h-24 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Ask for an explanation, quiz, correction or dashboard insight."
              />
            </label>
            <div className="flex flex-col gap-2 lg:pt-6">
              <label className="flex items-center gap-2 rounded-md border border-border bg-background p-2 text-sm">
                <input type="checkbox" checked={lockedTest} onChange={event => setLockedTest(event.target.checked)} />
                Locked test
              </label>
              <Button onClick={send} disabled={loading || !message.trim()}>
                {loading ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                Send
              </Button>
            </div>
          </div>
          {lockedTest ? (
            <div className="mt-3 flex gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" />
              Tutor assistance is blocked for locked-test answer help. General safe study advice remains available outside exam mode.
            </div>
          ) : null}
          {error ? <div className="mt-3 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</div> : null}
        </section>

        <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Brain className="h-5 w-5 text-primary" />
            Tutor conversation
          </h2>
          <div className="mt-4 space-y-4">
            {turns.length ? turns.map(turn => (
              <article key={turn.id} className="rounded-lg border border-border bg-background p-4">
                <p className="text-sm font-semibold text-muted-foreground">You</p>
                <p className="mt-1 text-sm">{turn.question}</p>
                <div className="mt-4 rounded-md bg-card p-4">
                  <p className="text-sm font-semibold text-primary">FluentPath Tutor</p>
                  <div className="mt-2 whitespace-pre-wrap text-sm leading-6">{turn.reply.answerMarkdown}</div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {turn.reply.actions.map(action => (
                      <span key={`${turn.id}-${action.label}`} className="rounded-md bg-muted px-2 py-1 text-xs font-medium">{action.label}</span>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <span>Confidence: {turn.reply.confidence}</span>
                    <span>Prompt: {turn.reply.promptVersion}</span>
                    <span>Provider: {turn.reply.provider}</span>
                    <span>Cost estimate: ${turn.reply.costEstimate.toFixed(6)}</span>
                  </div>
                </div>
              </article>
            )) : (
              <div className="rounded-md border border-dashed border-border bg-background p-6 text-center text-sm text-muted-foreground">
                Ask the Tutor a question to start a controlled-context conversation.
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
