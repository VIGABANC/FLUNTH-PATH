'use client'

import { useEffect, useRef, useState } from 'react'
import {
  X, BookmarkPlus, Plus, Volume2, Loader2,
  BookOpen, ChevronDown, ChevronUp, Sparkles,
  ArrowUpDown, Languages
} from 'lucide-react'
import type { WordLookupResult } from '@/app/api/reading/lookup/route'

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
  token: string
  sentence: string
  position: { x: number; y: number }
  cefrLevel?: string
  language?: 'ARABIC' | 'FRENCH' | 'NONE'
  passageSlug?: string
  onClose: () => void
  onSaveFlashcard?: (front: string, back: string, hint?: string, type?: string) => void
  onSavePhrasebook?: (phrase: string) => void
  onLookupSuccess?: (word: { word: string; lemma: string; pos: string; definition: string; cefrLevel?: string }) => void
}

// ─── Part-of-speech badge ─────────────────────────────────────────────────────

const POS_COLORS: Record<string, string> = {
  noun: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  verb: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  adjective: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  adverb: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
  preposition: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  conjunction: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300',
  other: 'bg-muted text-muted-foreground',
}

function PosBadge({ pos }: { pos: string }) {
  const key = pos.toLowerCase().split('/')[0] as keyof typeof POS_COLORS
  const cls = POS_COLORS[key] ?? POS_COLORS.other
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{pos}</span>
}

// ─── CEFR badge ───────────────────────────────────────────────────────────────

const CEFR_COLORS: Record<string, string> = {
  A1: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  A2: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  B1: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
  B2: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  C1: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  C2: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
}

function CefrBadge({ level }: { level?: string }) {
  if (!level) return null
  const cls = CEFR_COLORS[level] ?? 'bg-muted text-muted-foreground'
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}>{level}</span>
}

// ─── Pronunciation button ────────────────────────────────────────────────────

function PronounceButton({ word }: { word: string }) {
  const speak = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(word)
      utterance.lang = 'en-GB'
      utterance.rate = 0.9
      window.speechSynthesis.speak(utterance)
    }
  }
  return (
    <button
      onClick={speak}
      title="Hear pronunciation"
      aria-label={`Pronounce ${word}`}
      className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      <Volume2 className="h-3.5 w-3.5" />
    </button>
  )
}

// ─── Verb Analysis Panel ──────────────────────────────────────────────────────

function VerbPanel({ verbAnalysis }: { verbAnalysis: NonNullable<WordLookupResult['verbAnalysis']> }) {
  const [open, setOpen] = useState(false)

  const forms = [
    { label: 'Base', value: verbAnalysis.base },
    { label: '3rd person', value: verbAnalysis.thirdPerson },
    { label: 'Past simple', value: verbAnalysis.past },
    { label: 'Past participle', value: verbAnalysis.pastParticiple },
    { label: '-ing form', value: verbAnalysis.ingForm },
  ]

  return (
    <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 dark:border-emerald-800/50 dark:bg-emerald-900/20">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
      >
        <span className="flex items-center gap-1.5">
          <ArrowUpDown className="h-3.5 w-3.5" />
          Verb Forms
        </span>
        {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
      </button>

      {open && (
        <div className="border-t border-emerald-200 px-3 pb-3 pt-2 dark:border-emerald-800/50">
          <div className="mb-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
            {forms.map(f => (
              <div key={f.label} className="flex flex-col">
                <span className="text-[10px] text-muted-foreground">{f.label}</span>
                <span className="text-xs font-semibold text-foreground">{f.value}</span>
              </div>
            ))}
          </div>

          {verbAnalysis.tenseAspectInContext && (
            <div className="mt-2 rounded-lg bg-emerald-100 px-2.5 py-1.5 text-xs text-emerald-800 dark:bg-emerald-800/30 dark:text-emerald-200">
              <span className="font-medium">In this sentence:</span> {verbAnalysis.tenseAspectInContext}
            </div>
          )}

          {verbAnalysis.explanation && (
            <p className="mt-2 text-xs text-muted-foreground">{verbAnalysis.explanation}</p>
          )}

          {verbAnalysis.relatedPhrasalVerbs?.length ? (
            <div className="mt-2">
              <p className="mb-1 text-[10px] font-semibold uppercase text-muted-foreground">Phrasal verbs</p>
              <ul className="space-y-0.5">
                {verbAnalysis.relatedPhrasalVerbs.map(pv => (
                  <li key={pv} className="text-xs text-foreground">• {pv}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}

// ─── Main WordPopup ───────────────────────────────────────────────────────────

export default function WordPopup({
  token,
  sentence,
  position,
  cefrLevel = 'B1',
  language = 'NONE',
  passageSlug,
  onClose,
  onSaveFlashcard,
  onSavePhrasebook,
  onLookupSuccess
}: Props) {
  const [result, setResult] = useState<WordLookupResult | null>(null)
  const [source, setSource] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<'flash' | 'phrase' | null>(null)
  const [savingFlash, setSavingFlash] = useState(false)
  const [savingPhrase, setSavingPhrase] = useState(false)
  const [flashPreviewOpen, setFlashPreviewOpen] = useState(false)
  const [flashFront, setFlashFront] = useState('')
  const [flashBack, setFlashBack] = useState('')
  const [flashHint, setFlashHint] = useState('')
  const popupRef = useRef<HTMLDivElement>(null)

  // Fetch lookup
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    setResult(null)
    setSaved(null)
    setFlashPreviewOpen(false)
    setFlashFront('')
    setFlashBack('')
    setFlashHint('')

    fetch('/api/reading/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, sentence, cefrLevel, language, passageSlug }),
    })
      .then(r => r.json())
      .then(data => {
        if (!cancelled) {
          setResult(data.result ?? null)
          setSource(data.source ?? null)
          if (!data.result) {
             setError('No definition found.')
          } else if (onLookupSuccess) {
             onLookupSuccess({
               word: token,
               lemma: data.result.lemma || token,
               pos: data.result.partOfSpeech || 'word',
               definition: data.result.simpleEnglishDefinition || 'No definition',
               cefrLevel: data.result.cefrLevel
             })
          }
        }
      })
      .catch(() => { if (!cancelled) setError('Network error. Please try again.') })
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [token, sentence, cefrLevel, language, passageSlug, onLookupSuccess])

  // Close on outside click or Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    const handleClick = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('keydown', handleKey)
    document.addEventListener('mousedown', handleClick)
    return () => { document.removeEventListener('keydown', handleKey); document.removeEventListener('mousedown', handleClick) }
  }, [onClose])

  // Compute popup position to stay within viewport
  const popupStyle: React.CSSProperties = {
    position: 'fixed',
    top: Math.min(position.y + 12, window.innerHeight - 420),
    left: Math.min(position.x - 10, window.innerWidth - 340),
    zIndex: 9999,
    width: 320,
  }

  const handleSaveFlashcard = async () => {
    if (!result) return

    if (!flashPreviewOpen) {
      setFlashFront(result.token)
      setFlashBack(result.simpleEnglishDefinition)
      setFlashHint(result.originalExample ?? sentence)
      setFlashPreviewOpen(true)
      return
    }

    const front = flashFront.trim()
    const back = flashBack.trim()
    if (!front || !back) return

    setSavingFlash(true)
    try {
      const response = await fetch('/api/reading/save-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'flashcard',
          front,
          back,
          hint: flashHint.trim() || undefined,
          cardType: result.partOfSpeech === 'verb' ? 'VERB' : 'VOCABULARY',
          confirmed: true,
          tags: ['reading'],
          cefrLevel: result.cefrLevel ?? cefrLevel,
          passageSlug,
          sourceId: passageSlug,
        }),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(payload.error ?? 'Could not save this flashcard.')
      }
      setSaved('flash')
      onSaveFlashcard?.(front, back)
    } catch (err: any) {
      setError(err.message ?? 'Could not save this flashcard.')
    } finally {
      setSavingFlash(false)
    }
  }

  const handleSavePhrasebook = async () => {
    if (!result) return
    setSavingPhrase(true)
    try {
      const response = await fetch('/api/reading/save-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'phrasebook',
          phrase: result.token,
          meaning: result.contextualSense,
          example: result.originalExample ?? sentence,
          context: sentence,
          tags: ['reading', result.partOfSpeech],
          cefrLevel: result.cefrLevel ?? cefrLevel,
          passageSlug,
        }),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(payload.error ?? 'Could not save this phrase.')
      }
      onSavePhrasebook?.(result.token)
      setSaved('phrase')
    } catch (err: any) {
      setError(err.message ?? 'Could not save this phrase.')
    } finally {
      setSavingPhrase(false)
    }
  }

  return (
    <div ref={popupRef} style={popupStyle} role="dialog" aria-modal="true" aria-label={`Definition of ${token}`}>
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-foreground">{token}</span>
            {result && <PronounceButton word={token} />}
          </div>
          <button onClick={onClose} aria-label="Close word popup" className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[360px] overflow-y-auto px-4 py-3 space-y-3">
          {loading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground py-4 justify-center">
              <Loader2 className="h-4 w-4 animate-spin" />
              Looking up…
            </div>
          )}

          {error && !loading && (
            <p className="py-4 text-center text-sm text-muted-foreground">{error}</p>
          )}

          {result && !loading && (
            <>
              {/* Meta */}
              <div className="flex flex-wrap items-center gap-2">
                {result.partOfSpeech && <PosBadge pos={result.partOfSpeech} />}
                {result.cefrLevel && <CefrBadge level={result.cefrLevel} />}
                {result.britishIpa && (
                  <span className="text-xs text-muted-foreground font-mono">/{result.britishIpa}/</span>
                )}
                {source === 'ai_fallback' && (
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Sparkles className="h-3 w-3" /> AI
                  </span>
                )}
              </div>

              {/* Primary definition */}
              <div>
                <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">In this sentence</p>
                <p className="text-sm text-foreground leading-relaxed">{result.contextualSense}</p>
              </div>

              {/* Simple definition */}
              {result.simpleEnglishDefinition !== result.contextualSense && (
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Simple definition</p>
                  <p className="text-sm text-foreground leading-relaxed">{result.simpleEnglishDefinition}</p>
                </div>
              )}

              {/* Translations */}
              {(result.arabicTranslation || result.frenchTranslation) && (
                <div className="flex items-start gap-2 rounded-xl bg-muted/50 px-3 py-2">
                  <Languages className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <div className="space-y-0.5">
                    {result.arabicTranslation && (
                      <p className="text-sm font-medium" dir="rtl">{result.arabicTranslation}</p>
                    )}
                    {result.frenchTranslation && (
                      <p className="text-sm text-muted-foreground italic">{result.frenchTranslation}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Example */}
              {result.originalExample && (
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Example</p>
                  <p className="text-sm italic text-muted-foreground leading-relaxed">
                    &ldquo;{result.originalExample}&rdquo;
                  </p>
                </div>
              )}

              {/* Verb analysis */}
              {result.verbAnalysis && <VerbPanel verbAnalysis={result.verbAnalysis} />}
            </>
          )}
        </div>

        {/* Actions */}
        {result && !loading && (
          <div className="space-y-3 border-t border-border px-4 py-3">
            {flashPreviewOpen && (
              <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-3">
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground">
                  Front
                  <input
                    value={flashFront}
                    onChange={(event) => setFlashFront(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-xs font-medium text-foreground outline-none focus:border-primary"
                  />
                </label>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground">
                  Back
                  <textarea
                    value={flashBack}
                    onChange={(event) => setFlashBack(event.target.value)}
                    rows={3}
                    className="mt-1 w-full resize-none rounded-lg border border-border bg-background px-2 py-1.5 text-xs normal-case text-foreground outline-none focus:border-primary"
                  />
                </label>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground">
                  Hint
                  <input
                    value={flashHint}
                    onChange={(event) => setFlashHint(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-xs normal-case text-foreground outline-none focus:border-primary"
                  />
                </label>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                onClick={handleSaveFlashcard}
                disabled={savingFlash || saved === 'flash' || (flashPreviewOpen && (!flashFront.trim() || !flashBack.trim()))}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-60"
                aria-label={saved === 'flash' ? 'Saved to flashcards' : flashPreviewOpen ? 'Save edited flashcard' : 'Preview flashcard'}
              >
                {savingFlash ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                {saved === 'flash' ? 'Saved!' : flashPreviewOpen ? 'Save Card' : 'Preview Card'}
              </button>
              <button
                onClick={handleSavePhrasebook}
                disabled={savingPhrase || saved === 'phrase'}
                className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-medium text-foreground transition-all hover:bg-muted"
                aria-label={saved === 'phrase' ? 'Saved to phrasebook' : 'Save to phrasebook'}
              >
                {savingPhrase ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
                {saved === 'phrase' ? 'Saved' : 'Phrasebook'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
