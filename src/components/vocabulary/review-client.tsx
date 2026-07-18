"use client"

import { useMemo, useState, useTransition } from "react"
import type { DifficultyRating, FlashcardType } from "@prisma/client"
import { RotateCcw, CheckCircle2, Clock3 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { reviewCardAction, undoReviewAction } from "@/app/(dashboard)/vocabulary/actions"

export type ReviewCard = {
  id: string
  type: FlashcardType
  front: string
  back: string
  hint: string | null
  tags: string[]
  due: string
}

const ratings: Array<{ rating: DifficultyRating; label: string; className: string }> = [
  { rating: "AGAIN", label: "Again", className: "border-destructive/50 text-destructive hover:bg-destructive/10" },
  { rating: "HARD", label: "Hard", className: "border-amber-500/60 text-amber-700 hover:bg-amber-500/10 dark:text-amber-300" },
  { rating: "GOOD", label: "Good", className: "border-primary/50 text-primary hover:bg-primary/10" },
  { rating: "EASY", label: "Easy", className: "border-success/50 text-success hover:bg-success/10" },
]

export function ReviewClient({ cards }: { cards: ReviewCard[] }) {
  const [queue, setQueue] = useState(cards)
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [message, setMessage] = useState("")
  const [isPending, startTransition] = useTransition()

  const current = queue[index]
  const remaining = Math.max(queue.length - index, 0)
  const progress = useMemo(() => {
    if (queue.length === 0) return 100
    return Math.round((index / queue.length) * 100)
  }, [index, queue.length])

  const submitRating = (rating: DifficultyRating) => {
    if (!current) return
    setMessage("")
    startTransition(async () => {
      await reviewCardAction(current.id, rating, crypto.randomUUID())
      setRevealed(false)
      setIndex((value) => value + 1)
    })
  }

  const undo = () => {
    setMessage("")
    startTransition(async () => {
      try {
        await undoReviewAction()
        setIndex((value) => Math.max(0, value - 1))
        setRevealed(false)
        setMessage("Most recent review undone.")
      } catch {
        setMessage("There is no review to undo.")
      }
    })
  }

  if (!current) {
    return (
      <section className="flex min-h-[420px] flex-col items-center justify-center rounded-lg border bg-card p-8 text-center shadow-sm">
        <CheckCircle2 className="h-12 w-12 text-success" />
        <h1 className="mt-4 text-2xl font-bold">Review Queue Clear</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          No cards are due right now. New cards and lapses will appear here when FSRS schedules them.
        </p>
        <Button type="button" variant="outline" onClick={undo} disabled={isPending} className="mt-6 gap-2">
          <RotateCcw className="h-4 w-4" />
          Undo Most Recent Review
        </Button>
        {message && <p className="mt-3 text-sm text-primary">{message}</p>}
      </section>
    )
  }

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-5">
      <div className="rounded-lg border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Due review</p>
            <h1 className="text-2xl font-bold">{current.type.replaceAll("_", " ").toLowerCase()} card</h1>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock3 className="h-4 w-4" />
            {remaining} due
          </div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="rounded-lg border bg-card p-5 shadow-sm md:p-8">
        <div className="flex flex-wrap gap-2">
          {current.tags.slice(0, 5).map((tag) => (
            <span key={tag} className="rounded-full bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-8 min-h-40">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Front</p>
          <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">{current.front}</h2>
          {current.hint && <p className="mt-4 text-sm text-muted-foreground">{current.hint}</p>}
        </div>

        {revealed && (
          <div className="mt-6 rounded-md border bg-muted/40 p-4">
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Back</p>
            <p className="mt-3 text-xl font-semibold leading-relaxed">{current.back}</p>
            <p dir="rtl" className="mt-4 rounded-md border bg-background p-3 text-right text-sm leading-7">
              مثال عربي: راجع المعنى في السياق قبل اختيار التقييم.
            </p>
          </div>
        )}

        <div className="mt-8">
          {!revealed ? (
            <Button type="button" size="lg" onClick={() => setRevealed(true)} className="w-full">
              Show Answer
            </Button>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {ratings.map((item) => (
                <Button
                  key={item.rating}
                  type="button"
                  variant="outline"
                  onClick={() => submitRating(item.rating)}
                  disabled={isPending}
                  className={item.className}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="ghost" onClick={undo} disabled={isPending} className="gap-2">
          <RotateCcw className="h-4 w-4" />
          Undo
        </Button>
        {message && <p className="text-sm text-primary">{message}</p>}
      </div>
    </section>
  )
}
