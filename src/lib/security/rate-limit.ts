import { prisma } from "@/lib/prisma"

type RateLimitOptions = {
  key: string
  bucket: string
  limit: number
  windowMs: number
  now?: number
  durable?: {
    userId: string
    feature: string
  }
}

const memoryBuckets = new Map<string, number[]>()

export class RateLimitError extends Error {
  retryAfterSeconds: number

  constructor(message: string, retryAfterSeconds: number) {
    super(message)
    this.name = "RateLimitError"
    this.retryAfterSeconds = retryAfterSeconds
  }
}

export async function assertRateLimit(options: RateLimitOptions) {
  if (options.durable) {
    try {
      const checked = await assertDurableRateLimit(options)
      if (checked) return
    } catch (error) {
      if (error instanceof RateLimitError) throw error
    }
  }
  assertMemoryRateLimit(options)
}

export function assertMemoryRateLimit(options: RateLimitOptions) {
  const now = options.now ?? Date.now()
  const bucketKey = `${options.bucket}:${options.key}`
  const recent = (memoryBuckets.get(bucketKey) ?? []).filter(timestamp => now - timestamp < options.windowMs)
  if (recent.length >= options.limit) {
    const oldest = recent[0] ?? now
    const retryAfterSeconds = Math.max(1, Math.ceil((options.windowMs - (now - oldest)) / 1000))
    throw new RateLimitError("rate limit exceeded. Please try again later.", retryAfterSeconds)
  }
  recent.push(now)
  memoryBuckets.set(bucketKey, recent)
}

export function clearRateLimitsForTests() {
  memoryBuckets.clear()
}

async function assertDurableRateLimit(options: RateLimitOptions) {
  const client = prisma as unknown as {
    aiUsageLog?: {
      count: (args: { where: { userId: string; feature: string; createdAt: { gte: Date } } }) => Promise<number>
      create: (args: { data: { userId: string; feature: string; tokensIn: number; tokensOut: number; cost: number } }) => Promise<unknown>
    }
  }
  if (!client.aiUsageLog || !options.durable) return false

  const now = options.now ?? Date.now()
  const since = new Date(now - options.windowMs)
  const count = await client.aiUsageLog.count({
    where: {
      userId: options.durable.userId,
      feature: options.durable.feature,
      createdAt: { gte: since },
    },
  })
  if (count >= options.limit) {
    throw new RateLimitError("rate limit exceeded. Please try again later.", Math.ceil(options.windowMs / 1000))
  }
  await client.aiUsageLog.create({
    data: {
      userId: options.durable.userId,
      feature: options.durable.feature,
      tokensIn: 0,
      tokensOut: 0,
      cost: 0,
    },
  })
  return true
}
