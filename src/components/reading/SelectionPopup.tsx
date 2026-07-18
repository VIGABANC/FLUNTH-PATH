'use client'

import { useEffect, useRef, useState } from 'react'
import {
  X, Languages, Sparkles, HelpCircle,
  MessageCircle, ListTree, Loader2,
  Check, Save, Volume2, BookmarkPlus, PenLine
} from 'lucide-react'

type ActionType = 'translate' | 'explain_grammar' | 'simplify' | 'show_structure' | 'cloze' | 'ask_tutor' | 'save_phrase' | 'listen' | 'save_note'

type Props = {
  selectedText: string
  sentence: string
  position: { x: number; y: number; width: number }
  cefrLevel?: string
  language?: 'ARABIC' | 'FRENCH' | 'NONE'
  passageSlug?: string
  attemptId?: string
  startIndex?: number
  endIndex?: number
  onClose: () => void
  onSaveCloze?: (front: string, back: string, hint?: string) => void
  onSavedPhrase?: (phrase: string) => void
}

const ACTIONS: { id: ActionType; icon: React.ElementType; label: string; color: string }[] = [
  { id: 'translate', icon: Languages, label: 'Translate', color: 'text-blue-500' },
  { id: 'simplify', icon: Sparkles, label: 'Simplify', color: 'text-amber-500' },
  { id: 'explain_grammar', icon: HelpCircle, label: 'Grammar', color: 'text-emerald-500' },
  { id: 'show_structure', icon: ListTree, label: 'Structure', color: 'text-violet-500' },
  { id: 'cloze', icon: Save, label: 'Make Cloze', color: 'text-rose-500' },
  { id: 'ask_tutor', icon: MessageCircle, label: 'Ask Tutor', color: 'text-indigo-500' },
  { id: 'listen', icon: Volume2, label: 'Listen', color: 'text-teal-500' },
  { id: 'save_note', icon: PenLine, label: 'Add Note', color: 'text-orange-500' },
]

export default function SelectionPopup({
  selectedText,
  sentence,
  position,
  cefrLevel = 'B1',
  language = 'NONE',
  passageSlug,
  attemptId,
  startIndex,
  endIndex,
  onClose,
  onSaveCloze,
  onSavedPhrase
}: Props) {
  const [activeAction, setActiveAction] = useState<ActionType | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [savedCloze, setSavedCloze] = useState(false)
  const [clozeFront, setClozeFront] = useState('')
  const [clozeBack, setClozeBack] = useState('')
  const [clozeHint, setClozeHint] = useState('')

  const [noteText, setNoteText] = useState('')
  const [savedNote, setSavedNote] = useState(false)

  const popupRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    const handleClick = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('keydown', handleKey)
    document.addEventListener('mousedown', handleClick)
    return () => { document.removeEventListener('keydown', handleKey); document.removeEventListener('mousedown', handleClick) }
  }, [onClose])

  useEffect(() => {
    if (result?.clozeCard) {
      setClozeFront(result.clozeCard.front ?? '')
      setClozeBack(result.clozeCard.back ?? '')
      setClozeHint(result.clozeCard.hint ?? '')
      setSavedCloze(false)
    }
  }, [result])

  const handleAction = async (actionId: ActionType) => {
    if (actionId === 'listen') {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
        const utterance = new SpeechSynthesisUtterance(selectedText)
        utterance.lang = 'en-GB'
        utterance.rate = 0.9
        window.speechSynthesis.speak(utterance)
        setTimeout(onClose, 500)
      }
      return
    }

    if (actionId === 'save_note') {
      setActiveAction(actionId)
      setResult({ isNoteForm: true })
      return
    }

    setActiveAction(actionId)
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch('/api/reading/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: actionId,
          selectedText,
          sentence,
          cefrLevel,
          language,
          passageSlug,
          attemptId,
          startIndex,
          endIndex,
        })
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to perform action')

      setResult(data.result)

      if (actionId === 'save_phrase') {
        onSavedPhrase?.(selectedText)
        setTimeout(onClose, 1500)
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveCloze = async () => {
    if (!result?.clozeCard) return
    const front = clozeFront.trim()
    const back = clozeBack.trim()
    if (!front || !back) return

    setLoading(true)
    try {
      const response = await fetch('/api/reading/save-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'flashcard',
          front,
          back,
          clozeText: selectedText,
          hint: clozeHint.trim() || undefined,
          cardType: 'CLOZE',
          confirmed: true,
          tags: ['reading', 'cloze'],
          cefrLevel,
          passageSlug,
          sourceId: passageSlug,
        })
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(payload.error ?? 'Could not save this flashcard.')
      }
      setSavedCloze(true)
      onSaveCloze?.(front, back, clozeHint.trim() || undefined)
    } catch (err: any) {
      setError(err.message ?? 'Could not save this flashcard.')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveNote = async () => {
    if (!noteText.trim()) return
    setLoading(true)
    try {
      const response = await fetch('/api/reading/note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passageSlug,
          selectedText,
          noteText: noteText.trim(),
          startIndex,
          endIndex,
        })
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(payload.error ?? 'Could not save this note.')
      }
      setSavedNote(true)
      setTimeout(onClose, 1500)
    } catch (err: any) {
      setError(err.message ?? 'Could not save this note.')
    } finally {
      setLoading(false)
    }
  }

  // Position above the selection
  const popupStyle: React.CSSProperties = {
    position: 'fixed',
    top: Math.max(10, position.y - 10),
    left: Math.max(10, Math.min(position.x + position.width / 2, window.innerWidth - 330)),
    transform: 'translate(-50%, -100%)', // Center horizontally, place above
    zIndex: 9999,
    width: 320,
  }

  return (
    <div ref={popupRef} style={popupStyle} className="animate-in fade-in zoom-in-95 duration-200">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        {/* Header / Actions Menu */}
        {!activeAction ? (
          <div className="p-2">
            <div className="mb-2 flex items-center justify-between px-2 pt-1">
              <span className="text-xs font-semibold uppercase text-muted-foreground">Selection Actions</span>
              <button onClick={onClose} className="rounded-full p-1 text-muted-foreground hover:bg-muted"><X className="h-3 w-3" /></button>
            </div>
            <div className="grid grid-cols-2 gap-1">
              {ACTIONS.map(action => (
                <button
                  key={action.id}
                  onClick={() => handleAction(action.id)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
                >
                  <action.icon className={`h-4 w-4 ${action.color}`} />
                  {action.label}
                </button>
              ))}
              <button
                onClick={() => handleAction('save_phrase')}
                className="col-span-2 mt-1 flex items-center justify-center gap-2 rounded-xl bg-primary/10 px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/20"
              >
                <BookmarkPlus className="h-4 w-4" />
                Save to Phrasebook
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col max-h-[300px]">
            <div className="flex shrink-0 items-center justify-between border-b border-border bg-muted/30 px-3 py-2">
              <button onClick={() => { setActiveAction(null); setResult(null); setError(null) }} className="text-xs font-semibold text-muted-foreground hover:text-foreground">
                ← Back
              </button>
              <span className="text-xs font-bold text-foreground capitalize">{activeAction.replace('_', ' ')}</span>
              <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="h-3.5 w-3.5" /></button>
            </div>

            <div className="overflow-y-auto p-4 text-sm">
              {loading && (
                <div className="flex flex-col items-center gap-3 py-6 text-muted-foreground">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <span>Thinking...</span>
                </div>
              )}
              {error && !loading && <div className="text-rose-500 py-2">{error}</div>}

              {result && !loading && (
                <div className="space-y-4">
                  <div className="rounded-lg bg-muted/50 p-3 text-foreground/80 italic">
                    "{selectedText}"
                  </div>

                  {activeAction === 'save_note' ? (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                        <textarea
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          placeholder="Type your notes here..."
                          rows={4}
                          autoFocus
                          className="w-full resize-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                        />
                      </div>
                      <button
                        onClick={handleSaveNote}
                        disabled={savedNote || !noteText.trim()}
                        className="flex w-full justify-center items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-bold text-white transition-all hover:bg-orange-600 disabled:opacity-50"
                      >
                        {savedNote ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                        {savedNote ? 'Note Saved' : 'Save Note'}
                      </button>
                    </div>
                  ) : activeAction === 'cloze' && result.clozeCard ? (
                    <div className="space-y-3">
                      <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm">
                        <label className="block text-[10px] font-semibold uppercase text-muted-foreground">
                          Front
                          <textarea
                            value={clozeFront}
                            onChange={(event) => setClozeFront(event.target.value)}
                            rows={3}
                            className="mt-1 w-full resize-none rounded-lg border border-border bg-background px-2 py-1.5 text-xs normal-case text-foreground outline-none focus:border-primary"
                          />
                        </label>
                        <label className="block text-[10px] font-semibold uppercase text-muted-foreground">
                          Back
                          <input
                            value={clozeBack}
                            onChange={(event) => setClozeBack(event.target.value)}
                            className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-xs normal-case text-foreground outline-none focus:border-primary"
                          />
                        </label>
                        <label className="block text-[10px] font-semibold uppercase text-muted-foreground">
                          Hint
                          <input
                            value={clozeHint}
                            onChange={(event) => setClozeHint(event.target.value)}
                            className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-xs normal-case text-foreground outline-none focus:border-primary"
                          />
                        </label>
                      </div>
                      <button
                        onClick={handleSaveCloze}
                        disabled={savedCloze || !clozeFront.trim() || !clozeBack.trim()}
                        className="flex w-full justify-center items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50"
                      >
                        {savedCloze ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                        {savedCloze ? 'Saved to Flashcards' : 'Save Flashcard'}
                      </button>
                    </div>
                  ) : activeAction === 'show_structure' ? (
                     <div className="space-y-2 whitespace-pre-wrap font-mono text-xs">
                        {result.output}
                     </div>
                  ) : (
                    <div className="whitespace-pre-wrap leading-relaxed text-foreground">
                      {result.output}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Down pointing triangle */}
        <div className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b border-r border-border bg-card shadow-sm" />
      </div>
    </div>
  )
}
