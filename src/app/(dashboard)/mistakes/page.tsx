import { prisma } from "@/lib/prisma"
import { AlertCircle, Target, RotateCcw, ChevronRight, Clock, BookOpen } from "lucide-react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"

export const dynamic = "force-dynamic"

const SKILL_LABELS: Record<string, string> = {
  GRAMMAR: 'Grammar',
  VOCABULARY: 'Vocabulary',
  READING: 'Reading',
  LISTENING: 'Listening',
  WRITING: 'Writing',
  SPEAKING: 'Speaking',
}

const SKILL_COLORS: Record<string, string> = {
  GRAMMAR: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300',
  VOCABULARY: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
  READING: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  LISTENING: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  WRITING: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
  SPEAKING: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/30 dark:text-fuchsia-300',
}

export default async function MistakeBankPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const mistakes = await prisma.mistakeBankEntry.findMany({
    where: { userId: user.id, reviewed: false },
    orderBy: { createdAt: 'desc' }
  })

  // Group mistakes by skill/category
  const groupedMistakes = mistakes.reduce((acc, mistake) => {
    const cat = mistake.skill || 'GRAMMAR'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(mistake)
    return acc
  }, {} as Record<string, typeof mistakes>)

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-16 animate-in fade-in">
      {/* Header */}
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-destructive/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-destructive mb-3">
            <AlertCircle className="h-4 w-4" />
            Review Required
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Mistake Bank</h1>
          <p className="mt-2 text-lg text-muted-foreground max-w-2xl">
            Review the concepts you struggled with to build stronger language habits.
          </p>
        </div>
        {mistakes.length > 0 && (
          <div className="flex items-center gap-3 text-sm font-bold text-muted-foreground bg-muted/50 rounded-2xl px-5 py-3">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <span>{mistakes.length} unreviewed mistake{mistakes.length !== 1 ? 's' : ''}</span>
          </div>
        )}
      </header>

      {/* Empty State */}
      {mistakes.length === 0 && (
        <div className="flex flex-col items-center gap-6 rounded-3xl border-2 border-dashed border-border bg-muted/20 py-20 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-success/10 text-success">
            <Target className="h-10 w-10" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">You&apos;re doing great!</h2>
            <p className="mt-2 text-muted-foreground max-w-md mx-auto">
              Your Mistake Bank is empty. Complete lessons and checkpoints to identify areas for improvement.
            </p>
          </div>
          <Link
            href="/academy"
            className="flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-bold shadow-sm hover:bg-primary/90 transition-colors"
          >
            Go to Grammar Academy <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* Grouped Mistakes */}
      {Object.entries(groupedMistakes).map(([category, items]) => {
        const skillLabel = SKILL_LABELS[category] ?? category.replace('_', ' ')
        const skillColor = SKILL_COLORS[category] ?? 'bg-muted text-muted-foreground'
        return (
          <section key={category} className="space-y-5">
            {/* Section header */}
            <div className="flex items-center gap-3">
              <span className={`rounded-full px-3 py-1 text-sm font-bold ${skillColor}`}>
                {skillLabel}
              </span>
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs font-semibold text-muted-foreground">
                {items.length} error{items.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {items.map((mistake) => (
                <div
                  key={mistake.id}
                  className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:border-destructive/30"
                >
                  {/* Colored left accent bar */}
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-destructive rounded-l-2xl" />

                  {/* Date */}
                  <div className="flex items-center justify-between">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${skillColor}`}>
                      {skillLabel}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {new Date(mistake.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                  </div>

                  {/* Your answer (wrong) */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-destructive">
                      Your Answer
                    </p>
                    <p className="font-semibold text-foreground line-through decoration-destructive/60 decoration-2">
                      {mistake.userAnswer || '—'}
                    </p>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-dashed border-border" />

                  {/* Correct answer */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-success">
                      Correction / Rule
                    </p>
                    <p className="text-sm font-medium leading-relaxed text-foreground">
                      {mistake.correctAnswer ?? "Refer to the grammar rule to correct this."}
                    </p>
                  </div>

                  {/* Context / hint */}
                  {mistake.context && (
                    <div className="flex gap-2 rounded-xl bg-muted/50 p-3 border border-border/50">
                      <span className="text-base">💡</span>
                      <p className="text-xs font-medium text-muted-foreground leading-relaxed italic">
                        {mistake.context}
                      </p>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="pt-2 border-t border-border/50 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                      <BookOpen className="h-3.5 w-3.5" />
                      Grammar Exercise
                    </span>
                    <button
                      className="flex items-center gap-1.5 text-xs font-bold text-primary hover:underline underline-offset-4"
                      aria-label={`Review mistake: ${mistake.correctAnswer}`}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Review
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
