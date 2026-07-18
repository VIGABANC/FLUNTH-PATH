export type DuplicateKeyInput = {
  type: string
  sourceType: string
  sourceId?: string | null
  sourceSenseId?: string | null
  front: string
  back: string
}

export function makeDuplicateKey(input: DuplicateKeyInput) {
  const stableSource = [input.sourceType, input.sourceId ?? "custom", input.sourceSenseId ?? "whole"].join(":")
  const textKey = `${input.front.trim().toLowerCase()}::${input.back.trim().toLowerCase()}`
  return `${input.type}:${stableSource}:${textKey}`.slice(0, 500)
}

export function getLearnerDayBounds(timeZone: string, at = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(at)

  const year = parts.find((part) => part.type === "year")?.value
  const month = parts.find((part) => part.type === "month")?.value
  const day = parts.find((part) => part.type === "day")?.value

  if (!year || !month || !day) {
    const fallbackStart = new Date(at)
    fallbackStart.setUTCHours(0, 0, 0, 0)
    return {
      start: fallbackStart,
      end: new Date(fallbackStart.getTime() + 24 * 60 * 60 * 1000),
    }
  }

  const start = zonedWallTimeToUtc(timeZone, Number(year), Number(month), Number(day), 0, 0, 0)
  const nextDay = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day) + 1))
  const end = zonedWallTimeToUtc(timeZone, nextDay.getUTCFullYear(), nextDay.getUTCMonth() + 1, nextDay.getUTCDate(), 0, 0, 0)
  return { start, end }
}

function zonedWallTimeToUtc(timeZone: string, year: number, month: number, day: number, hour: number, minute: number, second: number) {
  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, second))
  const offset = getTimeZoneOffsetMs(timeZone, utcGuess)
  const firstPass = new Date(utcGuess.getTime() - offset)
  const correctedOffset = getTimeZoneOffsetMs(timeZone, firstPass)
  return new Date(utcGuess.getTime() - correctedOffset)
}

function getTimeZoneOffsetMs(timeZone: string, date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date)

  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  const asUtc = Date.UTC(value("year"), value("month") - 1, value("day"), value("hour") % 24, value("minute"), value("second"))
  return asUtc - date.getTime()
}
