'use client'

import { useState } from 'react'
import { Check, Loader2, Save, Sparkles, X } from 'lucide-react'

type LookedUpWord = {
  word: string
  lemma: string
  pos: string
  definition: string
  cefrLevel?: string
}

type Props = {
  words: LookedUpWord[]
  passageSlug: string
  cefrLevel: string
  onClose: () => void
}

export default function ReadingSessionSummary({ words, passageSlug, cefrLevel, onClose }: Props) {
  const [selected, setSelected] = useState<Set<number>>(new Set(words.map((_, i) => i)))
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const toggleWord = (index: number) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  const toggleAll = () => {
    if (selected.size === words.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(words.map((_, i) => i)))
    }
  }

  const handleBulkSave = async () => {
    if (selected.size === 0) return
    setSaving(true)

    const cardsToSave = Array.from(selected).map(i => {
      const w = words[i]
      return {
        front: w.word,
        back: w.definition,
        hint: w.pos,
        cardType: 'VOCABULARY' as const,
        tags: ['reading', 'auto-save'],
        cefrLevel,
        passageSlug,
        confirmed: true,
      }
    })

    try {
      const results = await Promise.allSettled(
        cardsToSave.map(card =>
          fetch('/api/reading/save-card', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(card),
          })
        )
      )
      setSaved(true)
    } catch {
      // Silently handle — individual failures are expected for duplicates
    } finally {
      setSaving(false)
    }
  }

  if (words.length === 0) return null

  return (
    <div className="rounded-2xl border border-border bg-card shadow-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-muted/30 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Reading Session Summary</h3>
            <p className="text-xs text-muted-foreground">
              You looked up {words.length} word{words.length !== 1 ? 's' : ''} during this session
            </p>
          </div>
        </div>
        <button onClick={onClose} className="rounded-full p-1.5 text-muted-foreground hover:bg-muted">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Word list */}
      <div className="max-h-[300px] overflow-y-auto divide-y divide-border">
        <div className="flex items-center justify-between px-5 py-2 bg-muted/20 text-xs text-muted-foreground">
          <button onClick={toggleAll} className="hover:text-foreground font-medium">
            {selected.size === words.length ? 'Deselect all' : 'Select all'}
          </button>
          <span>{selected.size} selected</span>
        </div>
        {words.map((w, i) => (
          <label
            key={`${w.word}-${i}`}
            className={`flex items-center gap-3 px-5 py-3 cursor-pointer transition-colors ${
              selected.has(i) ? 'bg-primary/5' : 'hover:bg-muted/30'
            }`}
          >
            <input
              type="checkbox"
              checked={selected.has(i)}
              onChange={() => toggleWord(i)}
              className="h-4 w-4 rounded border-border text-primary accent-primary"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm text-foreground">{w.word}</span>
                <span className="text-[10px] font-bold text-muted-foreground uppercase">{w.pos}</span>
                {w.cefrLevel && (
                  <span className="rounded bg-primary/10 px-1 py-0.5 text-[9px] font-bold text-primary">
                    {w.cefrLevel}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground truncate">{w.definition}</p>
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
            <><Check className="h-4 w-4" /> {selected.size} cards saved to your deck</>
          ) : (
            <><Save className="h-4 w-4" /> Save {selected.size} word{selected.size !== 1 ? 's' : ''} as flashcards</>
          )}
        </button>
      </div>
    </div>
  )
}
