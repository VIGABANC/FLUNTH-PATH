import { GraduationCap } from "lucide-react"

import { cn } from "@/lib/utils"

const cefrTone: Record<string, string> = {
  A1: "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200",
  A2: "border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-200",
  B1: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
  B2: "border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200",
  C1: "border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-200",
  C2: "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200",
}

const cefrLabel: Record<string, string> = {
  A1: "Beginner",
  A2: "Elementary",
  B1: "Intermediate",
  B2: "Upper intermediate",
  C1: "Advanced",
  C2: "Mastery",
}

export function CefrBadge({ level, showLabel = true, className }: { level: string; showLabel?: boolean; className?: string }) {
  const normalized = level.toUpperCase()

  return (
    <span
      className={cn(
        "inline-flex min-h-7 items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-semibold",
        cefrTone[normalized] ?? "border-border bg-muted text-muted-foreground",
        className,
      )}
      aria-label={`CEFR ${normalized}${cefrLabel[normalized] ? `, ${cefrLabel[normalized]}` : ""}`}
    >
      <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{normalized}</span>
      {showLabel && cefrLabel[normalized] ? <span className="font-medium">{cefrLabel[normalized]}</span> : null}
    </span>
  )
}
