import { AlertTriangle, CheckCircle2, Clock, FileQuestion, Loader2, Lock, WifiOff } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

type StateKind = "loading" | "empty" | "error" | "offline" | "unauthorized" | "timeout" | "success"

const stateMeta: Record<StateKind, { icon: typeof AlertTriangle; tone: string }> = {
  loading: { icon: Loader2, tone: "text-primary" },
  empty: { icon: FileQuestion, tone: "text-muted-foreground" },
  error: { icon: AlertTriangle, tone: "text-destructive" },
  offline: { icon: WifiOff, tone: "text-amber-600 dark:text-amber-400" },
  unauthorized: { icon: Lock, tone: "text-destructive" },
  timeout: { icon: Clock, tone: "text-amber-600 dark:text-amber-400" },
  success: { icon: CheckCircle2, tone: "text-success" },
}

export function StateBlock({
  kind,
  title,
  description,
  action,
  className,
}: {
  kind: StateKind
  title: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  const meta = stateMeta[kind]
  const Icon = meta.icon
  const assertive = kind === "error" || kind === "unauthorized" || kind === "timeout"

  return (
    <section
      role={assertive ? "alert" : "status"}
      aria-live={assertive ? "assertive" : "polite"}
      className={cn(
        "rounded-lg border border-border bg-card p-5 shadow-sm",
        "flex flex-col items-start gap-3 text-left sm:flex-row sm:items-center",
        className,
      )}
    >
      <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted", meta.tone)}>
        <Icon className={cn("h-5 w-5", kind === "loading" && "animate-spin motion-reduce:animate-none")} aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        {description ? <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </section>
  )
}

export function LoadingSkeleton({ rows = 3, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("space-y-3 rounded-lg border border-border bg-card p-5 shadow-sm", className)} role="status" aria-live="polite">
      <span className="sr-only">Loading content</span>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className={cn(
            "h-4 animate-pulse rounded-md bg-muted motion-reduce:animate-none",
            index === 0 ? "w-3/5" : index === rows - 1 ? "w-4/5" : "w-full",
          )}
        />
      ))}
    </div>
  )
}
