'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import {
  BookOpen, Clock, Trophy, Bookmark, BookmarkCheck,
  GraduationCap, Layers, Filter, Search, ChevronRight,
  Star, FileText, Briefcase, FlaskConical, BarChart2
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

type Passage = {
  id: string
  slug: string
  title: string
  cefrLevel: 'A1' | 'A2' | 'B1' | 'B2'
  genre: string
  topic: string | null
  wordCount: number
  estimatedMinutes: number
  isIeltsStyle: boolean
  learningObjectives: string[]
  questionCount: number
  isBookmarked: boolean
  lastAttempt: { score: number | null; completedAt: string | null } | null
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const LEVEL_COLORS: Record<string, string> = {
  A1: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  A2: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  B1: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
  B2: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
}

const GENRE_ICONS: Record<string, React.ElementType> = {
  Notice: FileText,
  Message: FileText,
  Email: FileText,
  'Instructions / Tips': Layers,
  Review: Star,
  Article: BookOpen,
  'Academic Report': GraduationCap,
  'Short Story': BookOpen,
}

function ScoreBar({ score }: { score: number | null }) {
  if (score === null) return null
  const color = score >= 80 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-500' : 'bg-red-500'
  return (
    <div className="mt-2 flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${score}%` }} />
      </div>
      <span className="text-xs font-medium tabular-nums text-muted-foreground">{score}%</span>
    </div>
  )
}

function PassageCard({ passage, onBookmark }: { passage: Passage; onBookmark: (slug: string) => void }) {
  const GenreIcon = GENRE_ICONS[passage.genre] ?? BookOpen
  const isCompleted = !!passage.lastAttempt?.completedAt

  return (
    <Link href={`/reading/${passage.slug}`} className="group block">
      <div className="relative h-full overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
        {/* Level badge */}
        <div className="mb-3 flex items-center justify-between">
          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${LEVEL_COLORS[passage.cefrLevel]}`}>
            {passage.cefrLevel}
          </span>
          <div className="flex items-center gap-2">
            {passage.isIeltsStyle && (
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                IELTS
              </span>
            )}
            <button
              onClick={e => { e.preventDefault(); onBookmark(passage.slug) }}
              aria-label={passage.isBookmarked ? 'Remove bookmark' : 'Bookmark this passage'}
              className="rounded-full p-1 text-muted-foreground transition-colors hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {passage.isBookmarked ? (
                <BookmarkCheck className="h-4 w-4 text-primary" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Icon + title */}
        <div className="mb-2 flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <GenreIcon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
              {passage.title}
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">{passage.genre}</p>
          </div>
        </div>

        {/* Topic pill */}
        {passage.topic && (
          <p className="mb-3 text-xs text-muted-foreground">{passage.topic}</p>
        )}

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {passage.estimatedMinutes} min
          </span>
          <span className="flex items-center gap-1">
            <FileText className="h-3.5 w-3.5" />
            {passage.wordCount} words
          </span>
          {passage.questionCount > 0 && (
            <span className="flex items-center gap-1">
              <Trophy className="h-3.5 w-3.5" />
              {passage.questionCount} questions
            </span>
          )}
        </div>

        {/* Progress */}
        {isCompleted && <ScoreBar score={passage.lastAttempt?.score ?? null} />}
        {!isCompleted && passage.lastAttempt && (
          <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">In progress…</p>
        )}

        {/* Completion badge */}
        {isCompleted && (
          <div className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow">
            <Trophy className="h-3 w-3" />
          </div>
        )}

        {/* Arrow */}
        <ChevronRight className="absolute bottom-4 right-4 h-4 w-4 text-muted-foreground/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
    </Link>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const LEVELS = ['All', 'A1', 'A2', 'B1', 'B2'] as const
const GOALS = [
  { label: 'All', icon: BookOpen, value: '' },
  { label: 'General', icon: BookOpen, value: 'General' },
  { label: 'Professional', icon: Briefcase, value: 'Professional' },
  { label: 'Academic', icon: GraduationCap, value: 'Academic' },
  { label: 'IELTS', icon: BarChart2, value: 'IELTS' },
]

export default function ReadingLabPage() {
  const [passages, setPassages] = useState<Passage[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedLevel, setSelectedLevel] = useState<string>('All')
  const [selectedGoal, setSelectedGoal] = useState<string>('')
  const [query, setQuery] = useState('')
  const [showBookmarked, setShowBookmarked] = useState(false)

  const fetchPassages = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (selectedLevel !== 'All') params.set('level', selectedLevel)
      if (selectedGoal === 'IELTS') params.set('ielts', 'true')
      const res = await fetch(`/api/reading/passages?${params}`)
      if (res.ok) {
        const data = await res.json()
        setPassages(data.passages ?? [])
      }
    } finally {
      setLoading(false)
    }
  }, [selectedLevel, selectedGoal])

  useEffect(() => { fetchPassages() }, [fetchPassages])

  const handleBookmark = useCallback(async (slug: string) => {
    await fetch('/api/reading/bookmark', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passageSlug: slug }),
    })
    setPassages(prev => prev.map(p => p.slug === slug ? { ...p, isBookmarked: !p.isBookmarked } : p))
  }, [])

  const filtered = passages.filter(p => {
    if (showBookmarked && !p.isBookmarked) return false
    if (query) {
      const q = query.toLowerCase()
      return p.title.toLowerCase().includes(q) || p.genre.toLowerCase().includes(q) || (p.topic ?? '').toLowerCase().includes(q)
    }
    return true
  })

  const grouped = ['A1', 'A2', 'B1', 'B2'].reduce<Record<string, Passage[]>>((acc, level) => {
    const levelPassages = filtered.filter(p => p.cefrLevel === level)
    if (levelPassages.length) acc[level] = levelPassages
    return acc
  }, {})

  const stats = {
    total: passages.length,
    completed: passages.filter(p => p.lastAttempt?.completedAt).length,
    bookmarked: passages.filter(p => p.isBookmarked).length,
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-16">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-8 text-white shadow-xl">
        <div className="relative z-10">
          <div className="mb-2 flex items-center gap-2 text-indigo-200">
            <BookOpen className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wider">Reading Lab</span>
          </div>
          <h1 className="text-3xl font-bold leading-tight">
            Read. Discover. Master.
          </h1>
          <p className="mt-2 max-w-lg text-indigo-100">
            Click any word to look it up. Select a phrase for grammar help.
            Work through A1 to B2 with original passages and scored comprehension questions.
          </p>
          {/* Stats */}
          <div className="mt-6 flex flex-wrap gap-4">
            {[
              { label: 'Passages', value: stats.total, icon: FileText },
              { label: 'Completed', value: stats.completed, icon: Trophy },
              { label: 'Bookmarked', value: stats.bookmarked, icon: BookmarkCheck },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-2 backdrop-blur-sm">
                <s.icon className="h-4 w-4 text-indigo-200" />
                <span className="text-sm">
                  <span className="font-bold">{s.value}</span>{' '}
                  <span className="text-indigo-200">{s.label}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
        {/* Decorative circles */}
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-8 right-16 h-48 w-48 rounded-full bg-white/5" />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search passages…"
            className="w-full rounded-xl border border-border bg-card py-2 pl-9 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Search passages"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Level filter */}
          <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-1">
            {LEVELS.map(l => (
              <button
                key={l}
                onClick={() => setSelectedLevel(l)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  selectedLevel === l
                    ? 'bg-primary text-primary-foreground shadow'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                aria-pressed={selectedLevel === l}
              >
                {l}
              </button>
            ))}
          </div>

          {/* Goal filter */}
          <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-1">
            {GOALS.map(g => (
              <button
                key={g.label}
                onClick={() => setSelectedGoal(g.value)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                  selectedGoal === g.value
                    ? 'bg-primary text-primary-foreground shadow'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                aria-pressed={selectedGoal === g.value}
              >
                <g.icon className="h-3 w-3" />
                {g.label}
              </button>
            ))}
          </div>

          {/* Bookmark filter */}
          <button
            onClick={() => setShowBookmarked(!showBookmarked)}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
              showBookmarked
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-card text-muted-foreground hover:text-foreground'
            }`}
            aria-pressed={showBookmarked}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Bookmarked
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-52 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      )}

      {/* Grouped passage cards */}
      {!loading && Object.entries(grouped).map(([level, levelPassages]) => (
        <section key={level} aria-labelledby={`level-${level}`}>
          <div className="mb-4 flex items-center gap-3">
            <span id={`level-${level}`} className={`rounded-full px-3 py-1 text-sm font-bold ${LEVEL_COLORS[level]}`}>
              {level}
            </span>
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">{levelPassages.length} passage{levelPassages.length !== 1 ? 's' : ''}</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {levelPassages.map(p => (
              <PassageCard key={p.id} passage={p} onBookmark={handleBookmark} />
            ))}
          </div>
        </section>
      ))}

      {/* Empty state */}
      {!loading && Object.keys(grouped).length === 0 && (
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
            <BookOpen className="h-8 w-8 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-semibold">No passages found</h2>
          <p className="text-sm text-muted-foreground">
            {showBookmarked ? 'You have no bookmarked passages yet.' : 'Try adjusting your filters or check back later.'}
          </p>
          {showBookmarked && (
            <button onClick={() => setShowBookmarked(false)} className="text-sm text-primary underline underline-offset-4">
              Show all passages
            </button>
          )}
        </div>
      )}
    </div>
  )
}
