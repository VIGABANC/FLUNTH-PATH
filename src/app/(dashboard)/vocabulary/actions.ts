"use server"

import { DifficultyRating, MasteryState } from "@prisma/client"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { prisma } from "@/lib/prisma"
import { createFlashcardForUser, reviewFlashcard, undoMostRecentReview, type CreateFlashcardInput } from "@/lib/flashcards"
import { createFlashcardFromSource, type AutomaticCardInput } from "@/lib/vocabulary"
import { proposeAutomaticFlashcardPreview } from "@/lib/flashcard-proposals"

async function requireUserId() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")
  return user.id
}

export async function saveWordAction(formData: FormData) {
  const userId = await requireUserId()
  const wordId = String(formData.get("wordId") ?? "")
  const senseId = String(formData.get("senseId") ?? "") || null
  const mastery = String(formData.get("mastery") ?? "LEARNING") as MasteryState

  const word = await prisma.vocabularyWord.findUnique({
    where: { id: wordId },
    select: { id: true },
  })

  if (!word) throw new Error("Word not found")

  await prisma.savedWord.upsert({
    where: {
      userId_wordId: {
        userId,
        wordId,
      },
    },
    create: {
      userId,
      wordId,
      senseId,
      masteryState: mastery,
    },
    update: {
      senseId,
      masteryState: mastery,
    },
  })

  revalidatePath("/vocabulary")
}

export async function createEditedFlashcardAction(input: CreateFlashcardInput & { confirmed: boolean }) {
  const userId = await requireUserId()

  if (!input.confirmed) {
    throw new Error("Preview and confirmation are required before saving a flashcard.")
  }

  const result = await createFlashcardForUser(userId, input)
  revalidatePath("/vocabulary")
  revalidatePath("/vocabulary/verbs")
  revalidatePath("/vocabulary/review")
  return {
    duplicate: result.duplicate,
    cardId: result.card.id,
  }
}

export async function reviewCardAction(cardId: string, rating: DifficultyRating, idempotencyKey: string) {
  const userId = await requireUserId()
  await reviewFlashcard(userId, cardId, rating, idempotencyKey)
  revalidatePath("/vocabulary/review")
}

export async function undoReviewAction() {
  const userId = await requireUserId()
  await undoMostRecentReview(userId)
  revalidatePath("/vocabulary/review")
}

export async function createFlashcardFromSourceAction(input: AutomaticCardInput) {
  const userId = await requireUserId()
  const result = await createFlashcardFromSource(userId, input)
  revalidatePath("/vocabulary/review")
  return result
}

export async function proposePreviewAction(input: AutomaticCardInput) {
  const preview = proposeAutomaticFlashcardPreview({
    ...input,
    userEdits: input.userEdits
      ? {
          ...input.userEdits,
          confirmed: false,
        }
      : undefined,
  })

  return {
    preview,
    saved: false,
    duplicate: false,
  }
}
