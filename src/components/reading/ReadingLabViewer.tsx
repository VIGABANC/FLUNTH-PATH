'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import {
  ChevronLeft, Flag, Check, FileText,
  Clock, ArrowRight, Loader2, Info,
  Type, Maximize, Minimize, Play, Square, Bookmark
} from 'lucide-react'
import Link from 'next/link'
import ClickableText from './ClickableText'
import WordPopup from './WordPopup'
import SelectionPopup from './SelectionPopup'
import ReadingSessionSummary from './ReadingSessionSummary'

type Question = {
  id: string
  question: string
  type: string
  targetSkill: string
  options: { id: string; text: string; orderIndex: number }[]
}

type Passage = {
  id: string
  slug: string
  title: string
  content: string
  cefrLevel: 'A1' | 'A2' | 'B1' | 'B2'
  genre: string
  language?: 'ARABIC' | 'FRENCH' | 'NONE'
  isIeltsStyle: boolean
  isBookmarked: boolean
  wordCount: number
  estimatedMinutes: number
  questions: Question[]
  lastAttempt: {
    score: number | null
    completedAt: string | null
    responses: { questionId: string; userAnswer: string; isCorrect: boolean; feedback: string | null }[]
  } | null
}

type Props = {
  passageSlug: string
  language?: 'ARABIC' | 'FRENCH' | 'NONE'
}

type PopupState =
  | { type: 'none' }
  | { type: 'word'; word: string; sentence: string; rect: DOMRect }
  | { type: 'selection'; text: string; sentence: string; rect: DOMRect; startIndex?: number; endIndex?: number }

export default function ReadingLabViewer({ passageSlug, language = 'NONE' }: Props) {
  const [passage, setPassage] = useState<Passage | null>(null)
  const [loading, setLoading] = useState(true)
  const [attemptId, setAttemptId] = useState<string | null>(null)

  const [popup, setPopup] = useState<PopupState>({ type: 'none' })

  // Scoring state
  const [responses, setResponses] = useState<Record<string, { userAnswer: string; isCorrect: boolean; feedback: string | null }>>({})
  const [isCompleted, setIsCompleted] = useState(false)
  const [score, setScore] = useState<number | null>(null)
  const [finishing, setFinishing] = useState(false)

  // Flashcard Bulk Save Integration
  const [sessionWords, setSessionWords] = useState<Array<{word: string; lemma: string; pos: string; definition: string; cefrLevel?: string}>>([])

  const [fontSize, setFontSize] = useState<'text-base' | 'text-lg' | 'text-xl' | 'text-2xl'>('text-lg')
  const [isFocusMode, setIsFocusMode] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isBookmarked, setIsBookmarked] = useState(false)

  // Tracking active reading time
  const activeSeconds = useRef(0)
  const lastPing = useRef(0)

  // Initialise lastPing inside an effect so Date.now() isn't called during render
  useEffect(() => { lastPing.current = Date.now() }, [])

  // Initial fetch
  useEffect(() => {
    let cancelled = false
    const init = async () => {
      try {
        setLoading(true)
        // 1. Fetch passage
        const resP = await fetch(`/api/reading/passages/${passageSlug}`)
        if (!resP.ok) throw new Error('Passage not found')
        const dataP = await resP.json()

        if (cancelled) return
        setPassage(dataP.passage)
        setIsBookmarked(dataP.passage.isBookmarked)

        // Load past responses if any
        if (dataP.passage.lastAttempt) {
          const respMap: Record<string, { userAnswer: string; isCorrect: boolean; feedback: string | null }> = {}
          dataP.passage.lastAttempt.responses.forEach((r: { questionId: string; userAnswer: string; isCorrect: boolean; feedback: string | null }) => {
            respMap[r.questionId] = r
          })
          setResponses(respMap)
          if (dataP.passage.lastAttempt.completedAt) {
            setIsCompleted(true)
            setScore(dataP.passage.lastAttempt.score)
          }
        }

        // 2. Start / Resume attempt
        if (!dataP.passage.lastAttempt?.completedAt) {
          const resA = await fetch('/api/reading/attempt', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'start', passageSlug, isIeltsMock: dataP.passage.isIeltsStyle })
          })
          if (resA.ok) {
            const dataA = await resA.json()
            setAttemptId(dataA.attempt.id)
          }
        }
      } catch (err) {
        console.error(err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    init()
    return () => { cancelled = true }
  }, [passageSlug])

  // Active time tracking ping loop
  useEffect(() => {
    if (!attemptId || isCompleted) return
    const interval = setInterval(() => {
      const now = Date.now()
      const delta = Math.floor((now - lastPing.current) / 1000)
      if (delta > 0 && delta <= 60) {
        activeSeconds.current += delta
        fetch('/api/reading/attempt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'ping', attemptId, deltaSeconds: delta }),
          keepalive: true
        }).catch(() => {})
      }
      lastPing.current = now
    }, 15000)
    return () => clearInterval(interval)
  }, [attemptId, isCompleted])

  const handleWordClick = useCallback((word: string, sentence: string, rect: DOMRect) => {
    // Disable lookups during IELTS mock tests
    if (passage?.isIeltsStyle && !isCompleted) return
    setPopup({ type: 'word', word, sentence, rect })
  }, [passage, isCompleted])

  const handleLookupSuccess = useCallback((wordData: { word: string; lemma: string; pos: string; definition: string; cefrLevel?: string }) => {
    setSessionWords(prev => {
      if (prev.some(w => w.lemma === wordData.lemma)) return prev
      return [...prev, wordData]
    })
  }, [])

  const handleSelection = useCallback((text: string, sentence: string, rect: DOMRect, offsets?: { startIndex: number; endIndex: number }) => {
    if (passage?.isIeltsStyle && !isCompleted) return
    setPopup({ type: 'selection', text, sentence, rect, startIndex: offsets?.startIndex, endIndex: offsets?.endIndex })
  }, [passage, isCompleted])

  const handleSelectionClear = useCallback(() => {
    setPopup(p => p.type === 'selection' ? { type: 'none' } : p)
  }, [])

  const handleAnswer = async (questionId: string, optionId: string) => {
    if (!attemptId || isCompleted) return

    // Optimistic UI update
    setResponses(prev => ({
      ...prev,
      [questionId]: { userAnswer: optionId, isCorrect: false, feedback: null } // Temporary state
    }))

    try {
      const res = await fetch('/api/reading/attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'answer', attemptId, questionId, selectedOptionId: optionId })
      })
      if (res.ok) {
        const data = await res.json()
        setResponses(prev => ({
          ...prev,
          [questionId]: {
            userAnswer: optionId,
            isCorrect: data.isCorrect,
            feedback: data.feedback
          }
        }))
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleFinish = async () => {
    if (!attemptId || !passage) return
    setFinishing(true)
    try {
      // Flush final ping delta
      const now = Date.now()
      const delta = Math.floor((now - lastPing.current) / 1000)
      const finalTime = activeSeconds.current + (delta > 0 && delta < 60 ? delta : 0)

      const res = await fetch('/api/reading/attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'finish', attemptId, activeSeconds: finalTime })
      })
      if (res.ok) {
        const data = await res.json()
        setIsCompleted(true)
        setScore(data.score)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setFinishing(false)
    }
  }

  const handleToggleBookmark = async () => {
    try {
      const res = await fetch('/api/reading/bookmark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passageSlug })
      })
      if (res.ok) {
        const data = await res.json()
        setIsBookmarked(data.bookmarked)
      }
    } catch (e) {
      console.error('Failed to toggle bookmark', e)
    }
  }

  const handleTogglePlay = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel()
      setIsPlaying(false)
    } else if (passage) {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(passage.content)
      utterance.lang = 'en-GB'
      utterance.rate = 0.9
      utterance.onend = () => setIsPlaying(false)
      window.speechSynthesis.speak(utterance)
      setIsPlaying(true)
    }
  }

  const handleCycleFontSize = () => {
    const sizes: ('text-base' | 'text-lg' | 'text-xl' | 'text-2xl')[] = ['text-base', 'text-lg', 'text-xl', 'text-2xl']
    const nextIndex = (sizes.indexOf(fontSize) + 1) % sizes.length
    setFontSize(sizes[nextIndex])
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!passage) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <FileText className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-bold">Passage not found</h2>
        <Link href="/reading" className="text-primary underline">Back to Reading Lab</Link>
      </div>
    )
  }

  const allAnswered = passage.questions.every(q => responses[q.id])

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-32">
      {/* Header */}
      {!isFocusMode && (
        <div className="flex items-center justify-between border-b border-border pb-6">
          <div className="flex items-center gap-4">
            <Link href="/reading" className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground">
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                  {passage.cefrLevel}
                </span>
                <span className="text-sm font-medium text-muted-foreground">{passage.genre}</span>
                {passage.isIeltsStyle && (
                  <span className="flex items-center gap-1 rounded-md bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300">
                    <Flag className="h-3 w-3" /> IELTS Mock
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {passage.title}
              </h1>
            </div>
          </div>
          <div className="hidden flex-col items-end gap-1 text-sm text-muted-foreground sm:flex">
            <span className="flex items-center gap-1.5"><FileText className="h-4 w-4" /> {passage.wordCount} words</span>
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {passage.estimatedMinutes} min read</span>
          </div>
        </div>
      )}

      {passage.isIeltsStyle && !isCompleted && !isFocusMode && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-800 dark:border-indigo-800/50 dark:bg-indigo-900/20 dark:text-indigo-200 flex gap-3">
          <Info className="h-5 w-5 shrink-0" />
          <p>
            <strong>IELTS Mock Test Mode:</strong> Dictionary lookups, translation, and grammar AI assistance are disabled during this exercise.
            Focus on context clues to answer the questions. Features will unlock once you complete the exercise.
          </p>
        </div>
      )}

      {/* Reader Controls Toolbar */}
      <div className="flex items-center justify-end gap-2 pb-2">
        <button onClick={handleCycleFontSize} className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors" title="Toggle Text Size">
          <Type className="h-4 w-4" />
        </button>
        <button onClick={handleTogglePlay} className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors" title={isPlaying ? "Stop Listening" : "Listen to Passage"}>
          {isPlaying ? <Square className="h-4 w-4 text-primary" fill="currentColor" /> : <Play className="h-4 w-4" />}
        </button>
        <button onClick={handleToggleBookmark} className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors" title={isBookmarked ? "Remove Bookmark" : "Bookmark Passage"}>
          <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-primary text-primary' : ''}`} />
        </button>
        <button onClick={() => setIsFocusMode(!isFocusMode)} className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors" title="Toggle Focus Mode">
          {isFocusMode ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
        </button>
      </div>

      {/* Reader area */}
      <div className={`rounded-2xl bg-card shadow-sm ring-1 ring-border font-serif relative transition-all duration-300 ${isFocusMode ? 'p-12 sm:p-16' : 'p-6 sm:p-10'} ${fontSize} leading-relaxed`}>
        <ClickableText
          text={passage.content}
          disabled={passage.isIeltsStyle && !isCompleted}
          onWordClick={handleWordClick}
          onSelection={handleSelection}
          onSelectionClear={handleSelectionClear}
        />
      </div>

      {/* Questions area */}
      {passage.questions.length > 0 && (
        <div className="space-y-6 pt-8">
          <h2 className="text-xl font-bold">Comprehension Check</h2>

          <div className="space-y-8">
            {passage.questions.map((q, i) => {
              const resp = responses[q.id]
              const answered = !!resp

              return (
                <div key={q.id} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                  <p className="mb-4 font-medium text-foreground">
                    <span className="mr-2 text-muted-foreground">{i + 1}.</span>
                    {q.question}
                  </p>

                  <div className="space-y-2">
                    {q.options.map(opt => {
                      const isSelected = resp?.userAnswer === opt.id

                      let btnClass = "w-full rounded-xl border p-4 text-left transition-all "
                      if (!answered) {
                        btnClass += "border-border bg-card hover:border-primary/50 hover:bg-muted"
                      } else if (isSelected) {
                        btnClass += resp.isCorrect
                          ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20"
                          : "border-rose-500 bg-rose-50 dark:bg-rose-900/20"
                      } else if (isCompleted && false /* Need a way to inject correct option id if we want to show it on failure */) {
                         // We don't have isCorrect flag per option exposed until finished and re-fetched ideally,
                         // but for now we rely on feedback to explain.
                         btnClass += "border-border opacity-50"
                      } else {
                        btnClass += "border-border opacity-50"
                      }

                      return (
                        <button
                          key={opt.id}
                          disabled={answered}
                          onClick={() => handleAnswer(q.id, opt.id)}
                          className={btnClass}
                        >
                          {opt.text}
                        </button>
                      )
                    })}
                  </div>

                  {answered && (
                    <div className={`mt-4 rounded-xl p-4 text-sm ${
                      resp.isCorrect
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                        : "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300"
                    }`}>
                      <p className="font-semibold mb-1">
                        {resp.isCorrect ? "Correct!" : "Incorrect"}
                      </p>
                      {resp.feedback && <p>{resp.feedback}</p>}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {!isCompleted && (
            <div className="flex justify-end pt-4">
              <button
                onClick={handleFinish}
                disabled={!allAnswered || finishing}
                className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50"
              >
                {finishing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5" />}
                Complete Exercise
              </button>
            </div>
          )}

          {isCompleted && score !== null && (
            <div className="mt-8 flex flex-col items-center justify-center gap-4 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 p-8 text-center text-white shadow-lg">
              <div className="text-sm font-semibold uppercase tracking-wider text-indigo-200">Final Score</div>
              <div className="text-6xl font-black">{score}%</div>
              <p className="text-indigo-100 max-w-sm">
                {score >= 80 ? "Excellent work! You've mastered this passage." :
                 score >= 50 ? "Good job! Review the questions you missed." :
                 "Keep practicing! Try reading the passage again."}
              </p>

              {/* Reading Session Summary (Bulk Flashcards) */}
              {sessionWords.length > 0 && (
                <div className="mt-8">
                  <ReadingSessionSummary
                    words={sessionWords}
                    passageSlug={passage.slug}
                    cefrLevel={passage.cefrLevel}
                    onClose={() => setSessionWords([])}
                  />
                </div>
              )}

              <Link
                href="/reading"
                className="mt-4 flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-indigo-600 transition-transform hover:scale-105"
              >
                Back to Library <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Popups */}
      {popup.type === 'word' && (
        <WordPopup
          token={popup.word}
          sentence={popup.sentence}
          position={popup.rect}
          cefrLevel={passage.cefrLevel}
          language={language}
          passageSlug={passage.slug}
          onClose={() => setPopup({ type: 'none' })}
          onLookupSuccess={handleLookupSuccess}
        />
      )}

      {popup.type === 'selection' && (
        <SelectionPopup
          selectedText={popup.text}
          sentence={popup.sentence}
          position={popup.rect}
          cefrLevel={passage.cefrLevel}
          language={language}
          passageSlug={passage.slug}
          attemptId={attemptId ?? undefined}
          startIndex={popup.startIndex}
          endIndex={popup.endIndex}
          onClose={() => setPopup({ type: 'none' })}
        />
      )}
    </div>
  )
}
