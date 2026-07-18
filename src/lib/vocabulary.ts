import "server-only"

import { MasteryState, Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { createFlashcardForUser } from "@/lib/flashcards"
import {
  proposeAutomaticFlashcardPreview,
  type AutomaticCardInput,
  type AutomaticCardSourceType,
} from "@/lib/flashcard-proposals"

export type VocabularyFilters = {
  q?: string
  level?: string
  theme?: string
  pos?: string
  frequency?: string
  academic?: string
  ielts?: string
  saved?: string
  mastery?: string
}

export type { AutomaticCardInput, AutomaticCardSourceType }

export async function listVocabulary(userId: string, filters: VocabularyFilters) {
  const where: Prisma.VocabularyWordWhereInput = {
    contentStatus: {
      in: ["REVIEW", "PUBLISHED"],
    },
  }

  if (filters.q) {
    where.OR = [
      { headword: { contains: filters.q, mode: "insensitive" } },
      { lemma: { contains: filters.q, mode: "insensitive" } },
      { simpleDefinition: { contains: filters.q, mode: "insensitive" } },
      { senses: { some: { definition: { contains: filters.q, mode: "insensitive" } } } },
    ]
  }

  if (isCefr(filters.level)) where.cefrLevel = filters.level
  if (filters.theme) where.topicTags = { has: filters.theme }
  if (filters.pos) where.partOfSpeech = filters.pos
  if (filters.frequency) where.frequencyBand = filters.frequency
  if (filters.academic === "yes") where.academicRelevance = { gt: 0 }
  if (filters.ielts === "yes") where.ieltsRelevance = { gt: 0 }
  if (filters.saved === "yes") where.savedBy = { some: { userId } }
  if (filters.saved === "no") where.savedBy = { none: { userId } }
  if (isMastery(filters.mastery)) where.savedBy = { some: { userId, masteryState: filters.mastery } }

  return prisma.vocabularyWord.findMany({
    where,
    include: {
      senses: {
        orderBy: { senseNumber: "asc" },
        take: 2,
      },
      savedBy: {
        where: { userId },
        take: 1,
      },
    },
    orderBy: [{ frequencyRank: "asc" }, { headword: "asc" }],
    take: 60,
  })
}

export async function getVocabularyFacets(userId: string) {
  const [themes, parts, bands, savedCount] = await Promise.all([
    prisma.vocabularyWord.findMany({
      select: { topicTags: true },
      where: { contentStatus: { in: ["REVIEW", "PUBLISHED"] } },
    }),
    prisma.vocabularyWord.findMany({
      distinct: ["partOfSpeech"],
      select: { partOfSpeech: true },
      orderBy: { partOfSpeech: "asc" },
    }),
    prisma.vocabularyWord.findMany({
      distinct: ["frequencyBand"],
      select: { frequencyBand: true },
      where: { frequencyBand: { not: null } },
      orderBy: { frequencyBand: "asc" },
    }),
    prisma.savedWord.count({ where: { userId } }),
  ])

  return {
    themes: [...new Set(themes.flatMap((entry) => entry.topicTags))].sort(),
    parts: parts.map((part) => part.partOfSpeech),
    bands: bands.map((band) => band.frequencyBand).filter(Boolean) as string[],
    savedCount,
  }
}

export async function listVerbs(filters: VocabularyFilters) {
  const where: Prisma.VerbWhereInput = {
    contentStatus: {
      in: ["REVIEW", "PUBLISHED"],
    },
  }

  if (filters.q) {
    where.OR = [
      { base: { contains: filters.q, mode: "insensitive" } },
      { arabicTranslation: { contains: filters.q, mode: "insensitive" } },
      { frenchTranslation: { contains: filters.q, mode: "insensitive" } },
    ]
  }
  if (isCefr(filters.level)) where.cefrLevel = filters.level
  if (filters.pos === "regular") where.regularity = "REGULAR"
  if (filters.pos === "irregular") where.regularity = "IRREGULAR"
  if (filters.theme) {
    where.OR = [
      ...(where.OR ?? []),
      { patterns: { path: ["tags"], array_contains: filters.theme } },
    ]
  }

  return prisma.verb.findMany({
    where,
    include: {
      phrasalVerbs: {
        take: 3,
      },
    },
    orderBy: [{ cefrLevel: "asc" }, { base: "asc" }],
    take: 100,
  })
}

export async function proposeAutomaticFlashcard(input: AutomaticCardInput) {
  return proposeAutomaticFlashcardPreview(input)
}

export async function createFlashcardFromSource(userId: string, input: AutomaticCardInput) {
  if (!input.userEdits?.confirmed) {
    return {
      preview: await proposeAutomaticFlashcard(input),
      saved: false,
      duplicate: false,
    }
  }

  const preview = await proposeAutomaticFlashcard(input)
  const result = await createFlashcardForUser(userId, {
    ...preview,
    context: {
      originalContext: input.context,
      sourceType: input.sourceType,
    },
  })

  return {
    preview,
    saved: true,
    duplicate: result.duplicate,
    card: result.card,
  }
}

function isCefr(value: string | undefined): value is "A1" | "A2" | "B1" | "B2" {
  return value === "A1" || value === "A2" || value === "B1" || value === "B2"
}

function isMastery(value: string | undefined): value is MasteryState {
  return value === "NOT_STARTED" || value === "LEARNING" || value === "PRACTISED" || value === "MASTERED" || value === "NEEDS_REVIEW"
}
