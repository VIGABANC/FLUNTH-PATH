import "server-only"

import { DifficultyRating, FlashcardSourceType, FlashcardType, Prisma } from "@prisma/client"
import { Rating, State, createEmptyCard, fsrs, type Card, type Grade } from "ts-fsrs"
import { getLearnerDayBounds, makeDuplicateKey } from "@/lib/flashcard-utils"
import { prisma } from "@/lib/prisma"

export { getLearnerDayBounds, makeDuplicateKey } from "@/lib/flashcard-utils"

const scheduler = fsrs()

type FsrsSnapshot = {
  due: string
  stability: number
  difficulty: number
  elapsedDays: number
  scheduledDays: number
  learningSteps: number
  reps: number
  lapses: number
  state: number
  lastReview: string | null
}

export type CreateFlashcardInput = {
  deckId?: string
  type: FlashcardType
  sourceType: FlashcardSourceType
  sourceId?: string
  sourceSenseId?: string
  vocabularyWordId?: string
  vocabularySenseId?: string
  verbId?: string
  front: string
  back: string
  clozeText?: string
  hint?: string
  context?: Prisma.InputJsonValue
  tags?: string[]
  duplicateKey?: string
}

export async function getOrCreateDefaultDeck(userId: string) {
  return prisma.flashcardDeck.upsert({
    where: {
      userId_name: {
        userId,
        name: "FluentPath Reviews",
      },
    },
    create: {
      userId,
      name: "FluentPath Reviews",
      description: "Vocabulary, grammar, verb, phrase, and mistake cards scheduled with FSRS.",
      isAuto: true,
      source: "phase_4",
    },
    update: {},
  })
}

export async function createFlashcardForUser(userId: string, input: CreateFlashcardInput) {
  const deck = input.deckId
    ? await prisma.flashcardDeck.findFirst({ where: { id: input.deckId, userId } })
    : await getOrCreateDefaultDeck(userId)

  if (!deck) {
    throw new Error("Deck not found")
  }

  const duplicateKey = input.duplicateKey ?? makeDuplicateKey(input)

  const existing = await prisma.flashcard.findUnique({
    where: {
      userId_duplicateKey: {
        userId,
        duplicateKey,
      },
    },
  })

  if (existing) {
    return { card: existing, duplicate: true }
  }

  const now = new Date()
  const emptyCard = createEmptyCard(now)

  const card = await prisma.flashcard.create({
    data: {
      userId,
      deckId: deck.id,
      type: input.type,
      sourceType: input.sourceType,
      sourceId: input.sourceId,
      sourceSenseId: input.sourceSenseId,
      vocabularyWordId: input.vocabularyWordId,
      vocabularySenseId: input.vocabularySenseId,
      verbId: input.verbId,
      front: input.front,
      back: input.back,
      clozeText: input.clozeText,
      hint: input.hint,
      context: input.context ?? Prisma.JsonNull,
      tags: input.tags ?? [],
      duplicateKey,
      fsrsState: {
        create: snapshotToStateData(cardToSnapshot(emptyCard)),
      },
    },
  })

  return { card, duplicate: false }
}

export async function getDueFlashcards(userId: string, limit = 20, timeZone = "UTC") {
  const { end } = getLearnerDayBounds(timeZone)

  return prisma.flashcard.findMany({
    where: {
      userId,
      suspended: false,
      fsrsState: {
        due: {
          lte: end,
        },
      },
    },
    include: {
      fsrsState: true,
    },
    orderBy: {
      fsrsState: {
        due: "asc",
      },
    },
    take: limit,
  })
}

export async function reviewFlashcard(userId: string, cardId: string, rating: DifficultyRating, idempotencyKey: string) {
  const previous = await prisma.flashcardReview.findFirst({
    where: { userId, idempotencyKey },
  })

  if (previous) {
    return previous
  }

  return prisma.$transaction(async (tx) => {
    const card = await tx.flashcard.findFirst({
      where: { id: cardId, userId },
      include: { fsrsState: true },
    })

    if (!card || !card.fsrsState) {
      throw new Error("Card not found")
    }

    const before = dbStateToCard(card.fsrsState)
    const reviewedAt = new Date()
    const result = scheduler.next(before, reviewedAt, ratingToFsrs(rating))
    const after = result.card

    const beforeSnapshot = cardToSnapshot(before)
    const afterSnapshot = cardToSnapshot(after)

    await tx.fsrsState.update({
      where: { cardId: card.id },
      data: {
        ...snapshotToStateData(afterSnapshot),
        lastRating: rating,
      },
    })

    return tx.flashcardReview.create({
      data: {
        userId,
        cardId: card.id,
        rating,
        reviewedAt,
        elapsedDays: result.log.elapsed_days,
        scheduledDays: result.log.scheduled_days,
        stateBefore: beforeSnapshot,
        stateAfter: afterSnapshot,
        idempotencyKey,
      },
    })
  })
}

export async function undoMostRecentReview(userId: string) {
  return prisma.$transaction(async (tx) => {
    const review = await tx.flashcardReview.findFirst({
      where: {
        userId,
        undo: null,
      },
      include: {
        card: {
          include: { fsrsState: true },
        },
      },
      orderBy: { reviewedAt: "desc" },
    })

    if (!review || !review.card.fsrsState) {
      throw new Error("No review to undo")
    }

    await tx.flashcardReviewUndo.create({
      data: {
        reviewId: review.id,
        userId,
      },
    })

    await tx.fsrsState.update({
      where: { cardId: review.cardId },
      data: {
        ...snapshotToStateData(review.stateBefore as FsrsSnapshot),
        lastRating: null,
      },
    })

    return review
  })
}

function ratingToFsrs(rating: DifficultyRating): Grade {
  switch (rating) {
    case "AGAIN":
      return Rating.Again
    case "HARD":
      return Rating.Hard
    case "GOOD":
      return Rating.Good
    case "EASY":
      return Rating.Easy
  }
}

function dbStateToCard(state: {
  due: Date
  stability: number
  difficulty: number
  elapsedDays: number
  scheduledDays: number
  learningSteps: number
  reps: number
  lapses: number
  state: number
  lastReview: Date | null
}): Card {
  return {
    due: state.due,
    stability: state.stability,
    difficulty: state.difficulty,
    elapsed_days: state.elapsedDays,
    scheduled_days: state.scheduledDays,
    learning_steps: state.learningSteps,
    reps: state.reps,
    lapses: state.lapses,
    state: state.state as State,
    last_review: state.lastReview ?? undefined,
  }
}

function cardToSnapshot(card: Card): FsrsSnapshot {
  return {
    due: card.due.toISOString(),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsedDays: card.elapsed_days,
    scheduledDays: card.scheduled_days,
    learningSteps: card.learning_steps,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
    lastReview: card.last_review?.toISOString() ?? null,
  }
}

function snapshotToStateData(snapshot: FsrsSnapshot) {
  return {
    due: new Date(snapshot.due),
    stability: snapshot.stability,
    difficulty: snapshot.difficulty,
    elapsedDays: snapshot.elapsedDays,
    scheduledDays: snapshot.scheduledDays,
    learningSteps: snapshot.learningSteps,
    reps: snapshot.reps,
    lapses: snapshot.lapses,
    state: snapshot.state,
    lastReview: snapshot.lastReview ? new Date(snapshot.lastReview) : null,
  }
}
