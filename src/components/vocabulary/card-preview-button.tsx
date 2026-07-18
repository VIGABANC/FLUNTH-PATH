"use client"

import { useState, useTransition } from "react"
import type { FlashcardSourceType, FlashcardType } from "@prisma/client"
import { Check, Edit3, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createEditedFlashcardAction } from "@/app/(dashboard)/vocabulary/actions"

type PreviewCardInput = {
  type: FlashcardType
  sourceType: FlashcardSourceType
  sourceId?: string
  sourceSenseId?: string
  vocabularyWordId?: string
  vocabularySenseId?: string
  verbId?: string
  front: string
  back: string
  hint?: string
  tags?: string[]
}

export function CardPreviewButton({ input, label = "Card" }: { input: PreviewCardInput; label?: string }) {
  const [open, setOpen] = useState(false)
  const [front, setFront] = useState(input.front)
  const [back, setBack] = useState(input.back)
  const [hint, setHint] = useState(input.hint ?? "")
  const [message, setMessage] = useState("")
  const [isPending, startTransition] = useTransition()

  const save = () => {
    setMessage("")
    startTransition(async () => {
      const result = await createEditedFlashcardAction({
        ...input,
        front,
        back,
        hint,
        confirmed: true,
      })
      setMessage(result.duplicate ? "Already in your deck." : "Saved to reviews.")
    })
  }

  if (!open) {
    return (
      <Button type="button" size="sm" onClick={() => setOpen(true)} className="gap-2">
        <Sparkles className="h-4 w-4" />
        {label}
      </Button>
    )
  }

  return (
    <div className="w-full rounded-md border bg-muted/30 p-3 md:min-w-72">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Edit3 className="h-4 w-4 text-primary" />
          Preview card
        </p>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Close
        </Button>
      </div>
      <div className="grid gap-3">
        <div className="space-y-1">
          <Label htmlFor={`front-${input.sourceId}`}>Front</Label>
          <Input id={`front-${input.sourceId}`} value={front} onChange={(event) => setFront(event.target.value)} />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`back-${input.sourceId}`}>Back</Label>
          <Input id={`back-${input.sourceId}`} value={back} onChange={(event) => setBack(event.target.value)} />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`hint-${input.sourceId}`}>Hint</Label>
          <Input id={`hint-${input.sourceId}`} value={hint} onChange={(event) => setHint(event.target.value)} />
        </div>
        <Button type="button" onClick={save} disabled={isPending || front.trim().length === 0 || back.trim().length === 0} className="gap-2">
          <Check className="h-4 w-4" />
          Save Card
        </Button>
        {message && <p className="text-xs font-medium text-primary">{message}</p>}
      </div>
    </div>
  )
}
