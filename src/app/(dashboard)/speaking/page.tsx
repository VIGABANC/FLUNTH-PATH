'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Mic, Search, Timer, AudioLines, Play, ChevronRight, Radio, BookOpen } from 'lucide-react'

const LEVELS = ['All', 'A1', 'A2', 'B1', 'B2'] as const

const LEVEL_COLORS: Record<string, string> = {
  A1: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  A2: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  B1: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
  B2: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
}

const MODE_LABELS: Record<string, string> = {
  READ_ALOUD: 'Read Aloud',
  SHADOWING: 'Shadowing',
  IMAGE_DESCRIPTION: 'Image Description',
  ROLE_PLAY: 'Role Play',
  IELTS_PART1: 'IELTS Part 1',
  IELTS_PART2: 'IELTS Part 2 (Cue Card)',
  IELTS_PART3: 'IELTS Part 3',
  FREE_RESPONSE: 'Free Response',
}

const MODE_COLORS: Record<string, string> = {
  IELTS_PART1: 'bg-primary/10 text-primary',
  IELTS_PART2: 'bg-primary/10 text-primary',
  IELTS_PART3: 'bg-primary/10 text-primary',
  READ_ALOUD: 'bg-muted text-muted-foreground',
  SHADOWING: 'bg-muted text-muted-foreground',
  IMAGE_DESCRIPTION: 'bg-muted text-muted-foreground',
  ROLE_PLAY: 'bg-muted text-muted-foreground',
  FREE_RESPONSE: 'bg-muted text-muted-foreground',
}

function TaskSkeleton() {
  return <div className="h-52 animate-pulse rounded-2xl bg-muted" />
}

export default function SpeakingPage() {
  const [tasks, setTasks] = useState<any[]>([])
  const [level, setLevel] = useState<(typeof LEVELS)[number]>('All')
  const [ieltsOnly, setIeltsOnly] = useState(false)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const params = new URLSearchParams()
    if (level !== 'All') params.set('level', level)
    setLoading(true)
    fetch(`/api/speaking/tasks?${params}`)
      .then(res => res.json())
      .then(data => setTasks(data.tasks ?? []))
      .finally(() => setLoading(false))
  }, [level])

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    return tasks.filter(task => {
      if (ieltsOnly && !task.mode?.startsWith('IELTS')) return false
      return !q || task.title.toLowerCase().includes(q) || task.mode?.toLowerCase().includes(q)
    })
  }, [tasks, query, ieltsOnly])

  const ieltsCount = tasks.filter(t => t.mode?.startsWith('IELTS')).length

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-16 animate-in fade-in">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-700 p-8 text-white shadow-xl">
        <div className="relative z-10">
          <div className="mb-2 flex items-center gap-2 text-white/70">
            <Mic className="h-5 w-5" />
            <span className="text-sm font-bold uppercase tracking-wider">Speaking Studio</span>
          </div>
          <h1 className="text-3xl font-bold leading-tight">
            Record, review and improve spoken English
          </h1>
          <p className="mt-2 max-w-lg text-white/80 leading-relaxed">
            Read aloud, shadowing, image description, role play and IELTS speaking simulations with private recording storage and structured AI feedback.
          </p>
          {/* Stats */}
          <div className="mt-6 flex flex-wrap gap-3">
            {[
              { label: 'Tasks', value: tasks.length, icon: Radio },
              { label: 'IELTS Format', value: ieltsCount, icon: BookOpen },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-2 backdrop-blur-sm">
                <s.icon className="h-4 w-4 text-white/60" />
                <span className="text-sm">
                  <span className="font-bold">{s.value}</span>{' '}
                  <span className="text-white/70">{s.label}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
        {/* Decorative */}
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-8 right-16 h-48 w-48 rounded-full bg-white/5" />
        <Mic className="pointer-events-none absolute bottom-4 right-8 h-32 w-32 text-white/5" />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search speaking tasks…"
            className="w-full rounded-xl border border-border bg-card py-2.5 pl-9 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Search speaking tasks"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-1 shadow-sm">
            {LEVELS.map(l => (
              <button
                key={l}
                type="button"
                onClick={() => setLevel(l)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all min-h-[36px] ${
                  level === l
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                aria-pressed={level === l}
              >
                {l}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIeltsOnly(v => !v)}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all min-h-[44px] ${
              ieltsOnly
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-card text-muted-foreground hover:text-foreground'
            }`}
            aria-pressed={ieltsOnly}
          >
            IELTS only
          </button>
        </div>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <TaskSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Task Cards */}
      {!loading && filtered.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map(task => {
            const responseSeconds = task.currentVersion?.responseSeconds ?? 120
            const modeLabel = MODE_LABELS[task.mode] ?? task.mode?.replaceAll('_', ' ') ?? 'Practice'
            const modeColor = MODE_COLORS[task.mode] ?? 'bg-muted text-muted-foreground'
            return (
              <Link
                key={task.id}
                href={`/speaking/${task.slug}`}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                {/* Badges row */}
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${LEVEL_COLORS[task.cefrLevel] ?? 'bg-muted text-muted-foreground'}`}>
                    {task.cefrLevel}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${modeColor}`}>
                    {modeLabel}
                  </span>
                </div>

                {/* Icon + title */}
                <div className="mb-3 flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300 group-hover:scale-105 transition-transform">
                    <Mic className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-bold leading-snug text-foreground group-hover:text-primary transition-colors">
                      {task.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground leading-relaxed">
                      {task.summary}
                    </p>
                  </div>
                </div>

                {/* Meta */}
                <div className="mt-4 pt-4 border-t border-border/50 flex items-center justify-between text-xs font-semibold text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Timer className="h-3.5 w-3.5" />
                    {responseSeconds}s response time
                  </span>
                  <span className="flex items-center text-primary opacity-0 group-hover:opacity-100 transition-all translate-x-1 group-hover:translate-x-0">
                    Start <Play className="h-3.5 w-3.5 ml-1" />
                  </span>
                </div>

                {/* Hover play button */}
                <div className="absolute bottom-5 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-violet-600 text-white opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-md">
                  <Mic className="h-4 w-4" />
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {/* Empty state */}
      {!loading && filtered.length === 0 && (
        <div className="flex flex-col items-center gap-4 rounded-3xl border-2 border-dashed border-border bg-muted/20 py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
            <Mic className="h-8 w-8 text-muted-foreground opacity-50" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">No tasks found</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Try adjusting your filters or check back after content is seeded.
            </p>
          </div>
          {(level !== 'All' || ieltsOnly || query) && (
            <button
              onClick={() => { setLevel('All'); setIeltsOnly(false); setQuery('') }}
              className="text-sm font-semibold text-primary underline underline-offset-4"
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  )
}
