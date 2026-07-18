'use client'

import { useState } from 'react'
import { Check, Loader2, Save, Sparkles, X } from 'lucide-react'

type Concept = {
  id: string
  name: string
  description?: string
}

type Props = {
  concepts: Concept[]
  lessonSlug: string
  cefrLevel: string
  onClose: () => void
}

export default function AcademySessionSummary({ concepts, lessonSlug, cefrLevel, onClose }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set(concepts.map(c => c.id)))
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const toggleConcept = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    if (selected.size === concepts.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(concepts.map(c => c.id)))
    }
  }

  const handleBulkSave = async () => {
    if (selected.size === 0) return
    setSaving(true)

    const cardsToSave = concepts
      .filter(c => selected.has(c.id))
      .map(c => ({
        action: 'flashcard' as const,
        front: c.name,
        back: c.description || 'Review this grammar concept.',
        hint: 'Grammar',
        cardType: 'GRAMMAR' as const,
        tags: ['academy', 'auto-save', `lesson-${lessonSlug}`],
        cefrLevel,
        confirmed: true,
      }))

    try {
      await Promise.allSettled(
        cardsToSave.map(card =>
          fetch('/api/reading/save-card', { // Using same API for flashcard saves
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(card),
          })
        )
      )
      setSaved(true)
    } catch {
      // Silently handle
    } finally {
      setSaving(false)
    }
  }

  if (concepts.length === 0) return null

  return (
    <div className="rounded-2xl border border-border bg-card shadow-lg overflow-hidden max-w-lg mx-auto mt-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-muted/30 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Grammar Concepts Learned</h3>
            <p className="text-xs text-muted-foreground">
              Add these concepts to your daily flashcard reviews
            </p>
          </div>
        </div>
        <button onClick={onClose} className="rounded-full p-1.5 text-muted-foreground hover:bg-muted">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Concept list */}
      <div className="max-h-[300px] overflow-y-auto divide-y divide-border text-left">
        <div className="flex items-center justify-between px-5 py-2 bg-muted/20 text-xs text-muted-foreground">
          <button onClick={toggleAll} className="hover:text-foreground font-medium">
            {selected.size === concepts.length ? 'Deselect all' : 'Select all'}
          </button>
          <span>{selected.size} selected</span>
        </div>
        {concepts.map((c) => (
          <label
            key={c.id}
            className={`flex items-start gap-3 px-5 py-3 cursor-pointer transition-colors ${
              selected.has(c.id) ? 'bg-primary/5' : 'hover:bg-muted/30'
            }`}
          >
            <input
              type="checkbox"
              checked={selected.has(c.id)}
              onChange={() => toggleConcept(c.id)}
              className="mt-1 h-4 w-4 rounded border-border text-primary accent-primary"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm text-foreground">{c.name}</span>
                <span className="rounded bg-primary/10 px-1 py-0.5 text-[9px] font-bold text-primary">
                  {cefrLevel}
                </span>
              </div>
              {c.description && <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{c.description}</p>}
            </div>
          </label>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-border px-5 py-4">
        <button
          onClick={handleBulkSave}
          disabled={saving || saved || selected.size === 0}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50"
        >
          {saving ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
          ) : saved ? (
            <><Check className="h-4 w-4" /> {selected.size} concepts saved</>
          ) : (
            <><Save className="h-4 w-4" /> Save {selected.size} concept{selected.size !== 1 ? 's' : ''}</>
          )}
        </button>
      </div>
    </div>
  )
}
