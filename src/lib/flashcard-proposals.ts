import type { FlashcardSourceType, FlashcardType } from "@prisma/client"
import { makeDuplicateKey } from "@/lib/flashcard-utils"

export type AutomaticCardSourceType =
  | "READING_SELECTION"
  | "GRAMMAR_LESSON"
  | "WRITING_ERROR"
  | "SPEAKING_ERROR"
  | "REPEATED_TEST_MISTAKE"
  | "SELECTED_PHRASE"

export type AutomaticCardInput = {
  sourceType: AutomaticCardSourceType
  sourceId: string
  senseId?: string
  context: string
  proposedCardType: FlashcardType
  userEdits?: {
    front: string
    back: string
    hint?: string
    tags?: string[]
    confirmed: boolean
  }
}

export function proposeAutomaticFlashcardPreview(input: AutomaticCardInput) {
  const front = input.userEdits?.front ?? proposalFront(input)
  const back = input.userEdits?.back ?? input.context.trim()
  const hint = input.userEdits?.hint ?? "Edit this preview before saving it to your review deck."
  const sourceType = automaticToFlashcardSource(input.sourceType)

  return {
    type: input.proposedCardType,
    sourceType,
    sourceId: input.sourceId,
    sourceSenseId: input.senseId,
    front,
    back,
    hint,
    tags: input.userEdits?.tags ?? [input.sourceType.toLowerCase().replaceAll("_", "-")],
    duplicateKey: makeDuplicateKey({
      type: input.proposedCardType,
      sourceType,
      sourceId: input.sourceId,
      sourceSenseId: input.senseId,
      front,
      back,
    }),
  }
}

export function automaticToFlashcardSource(sourceType: AutomaticCardSourceType): FlashcardSourceType {
  switch (sourceType) {
    case "READING_SELECTION":
      return "READING_SELECTION"
    case "GRAMMAR_LESSON":
      return "GRAMMAR_LESSON"
    case "WRITING_ERROR":
      return "WRITING_ERROR"
    case "SPEAKING_ERROR":
      return "SPEAKING_ERROR"
    case "REPEATED_TEST_MISTAKE":
      return "REPEATED_TEST_MISTAKE"
    case "SELECTED_PHRASE":
      return "PHRASE"
  }
}

function proposalFront(input: AutomaticCardInput) {
  switch (input.proposedCardType) {
    case "CLOZE":
      return input.context.replace(/\b([A-Za-z]{4,})\b/, "{{c1::$1}}")
    case "GRAMMAR":
      return "What grammar point should I remember from this?"
    case "PERSONAL_MISTAKE":
      return "Correct my mistake and explain the pattern."
    case "COLLOCATION":
      return "Complete the natural word partnership."
    case "PHRASE":
      return "When can I use this phrase naturally?"
    case "VERB":
      return "What are the key forms and pattern for this verb?"
    case "VOCABULARY":
      return "What does this word or phrase mean in this context?"
  }
}
