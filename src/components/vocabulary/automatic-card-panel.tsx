"use client"

import { useState, useTransition } from "react"
import type { FlashcardType } from "@prisma/client"
import { Wand2, Save, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createFlashcardFromSourceAction, proposePreviewAction } from "@/app/(dashboard)/vocabulary/actions"

type Preview = {
  front: string
  back: string
  hint?: string | null
  tags: string[]
}

const cardTypes: FlashcardType[] = ["VOCABULARY", "GRAMMAR", "VERB", "CLOZE", "COLLOCATION", "PHRASE", "PERSONAL_MISTAKE"]

export function AutomaticCardPanel() {
  const [context, setContext] = useState("I often confuse make a decision with do a decision.")
  const [cardType, setCardType] = useState<FlashcardType>("PERSONAL_MISTAKE")
  const [preview, setPreview] = useState<Preview | null>(null)
  const [message, setMessage] = useState("")
  const [isPending, startTransition] = useTransition()

  const propose = () => {
    setMessage("")
    startTransition(async () => {
      const result = await proposePreviewAction({
        sourceType: "WRITING_ERROR",
        sourceId: "manual-preview",
        context,
        proposedCardType: cardType,
      })
      setPreview(result.preview)
      setMessage("Preview ready. Edit it before saving.")
    })
  }

  const save = () => {
    if (!preview) return
    setMessage("")
    startTransition(async () => {
      const result = await createFlashcardFromSourceAction({
        sourceType: "WRITING_ERROR",
        sourceId: "manual-preview",
        context,
        proposedCardType: cardType,
        userEdits: {
          front: preview.front,
          back: preview.back,
          hint: preview.hint ?? undefined,
          tags: preview.tags,
          confirmed: true,
        },
      })
      setMessage(result.duplicate ? "This card already exists in your deck." : "Card saved to your FSRS review deck.")
    })
  }

  return (
    <section className="rounded-lg border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Wand2 className="h-5 w-5 text-primary" />
            Automatic Card Preview
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Try the typed card hook with an editable learner context before saving.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_220px_auto]">
        <div className="space-y-2">
          <Label htmlFor="auto-context">Learner context</Label>
          <textarea
            id="auto-context"
            value={context}
            onChange={(event) => setContext(event.target.value)}
            className="min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="auto-card-type">Card type</Label>
          <select
            id="auto-card-type"
            value={cardType}
            onChange={(event) => setCardType(event.target.value as FlashcardType)}
            className="h-10 w-full rounded-md border bg-background px-3 text-sm"
          >
            {cardTypes.map((type) => (
              <option key={type} value={type}>
                {type.replaceAll("_", " ").toLowerCase()}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <Button type="button" onClick={propose} disabled={isPending || context.trim().length < 3} className="w-full gap-2">
            <Eye className="h-4 w-4" />
            Preview
          </Button>
        </div>
      </div>

      {preview && (
        <div className="mt-4 grid gap-3 rounded-md border bg-muted/30 p-3 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="preview-front">Front</Label>
            <Input id="preview-front" value={preview.front} onChange={(event) => setPreview({ ...preview, front: event.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="preview-back">Back</Label>
            <Input id="preview-back" value={preview.back} onChange={(event) => setPreview({ ...preview, back: event.target.value })} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="preview-hint">Hint</Label>
            <Input id="preview-hint" value={preview.hint ?? ""} onChange={(event) => setPreview({ ...preview, hint: event.target.value })} />
          </div>
          <div className="flex items-center justify-between gap-3 md:col-span-2">
            <p className="text-xs text-muted-foreground">Duplicate protection uses the learner, source, card type, and edited front/back.</p>
            <Button type="button" onClick={save} disabled={isPending} className="gap-2">
              <Save className="h-4 w-4" />
              Save Card
            </Button>
          </div>
        </div>
      )}

      {message && <p className="mt-3 text-sm font-medium text-primary">{message}</p>}
    </section>
  )
}
