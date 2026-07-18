import { prisma } from "@/lib/prisma"

export async function getLockedReadingAssistanceReason(userId: string, input: { passageSlug?: string; attemptId?: string }) {
  if (input.attemptId) {
    const attempt = await prisma.readingAttempt.findFirst({
      where: { id: input.attemptId, userId },
      select: { isIeltsMock: true, completedAt: true },
    })

    if (attempt?.isIeltsMock && !attempt.completedAt) {
      return "Assistance is disabled during a locked IELTS mock test."
    }
  }

  if (!input.passageSlug) return null

  const passage = await prisma.readingPassage.findUnique({
    where: { slug: input.passageSlug },
    select: {
      id: true,
      isIeltsStyle: true,
      attempts: {
        where: { userId },
        select: { completedAt: true },
        orderBy: { startedAt: "desc" },
        take: 1,
      },
    },
  })

  if (!passage?.isIeltsStyle) return null

  const latestAttempt = passage.attempts[0]
  if (!latestAttempt?.completedAt) {
    return "Assistance is disabled during a locked IELTS mock test."
  }

  return null
}

export function validateSelectionOffsets(
  content: string,
  selectedText: string,
  offsets?: { startIndex?: number; endIndex?: number },
) {
  if (offsets?.startIndex === undefined || offsets.endIndex === undefined) {
    return { valid: true, startIndex: null, endIndex: null }
  }

  const { startIndex, endIndex } = offsets
  if (!Number.isInteger(startIndex) || !Number.isInteger(endIndex) || startIndex < 0 || endIndex <= startIndex) {
    return { valid: false, startIndex, endIndex }
  }

  const exact = content.slice(startIndex, endIndex)
  return {
    valid: exact === selectedText,
    startIndex,
    endIndex,
  }
}
