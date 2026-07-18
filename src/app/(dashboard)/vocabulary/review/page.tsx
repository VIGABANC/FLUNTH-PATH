import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft, History, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"
import { prisma } from "@/lib/prisma"
import { getDueFlashcards } from "@/lib/flashcards"
import { ReviewClient, type ReviewCard } from "@/components/vocabulary/review-client"

export const dynamic = "force-dynamic"

export default async function ReviewPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const profile = await prisma.userProfile.findUnique({ where: { id: user.id }, select: { timezone: true } })
  const timezone = profile?.timezone ?? "UTC"
  const [dueCards, recentReviews] = await Promise.all([
    getDueFlashcards(user.id, 30, timezone),
    prisma.flashcardReview.findMany({
      where: { userId: user.id },
      include: { undo: true },
      orderBy: { reviewedAt: "desc" },
      take: 5,
    }),
  ])

  const cards: ReviewCard[] = dueCards.map((card) => ({
    id: card.id,
    type: card.type,
    front: card.front,
    back: card.back,
    hint: card.hint,
    tags: card.tags,
    due: card.fsrsState?.due.toISOString() ?? new Date().toISOString(),
  }))

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <header className="rounded-lg border bg-card p-5 shadow-sm">
        <Button asChild variant="ghost" size="sm" className="mb-4 gap-2">
          <Link href="/vocabulary">
            <ArrowLeft className="h-4 w-4" />
            Vocabulary
          </Link>
        </Button>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-primary">
              <ShieldCheck className="h-4 w-4" />
              Server-side FSRS
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">Flashcard Review</h1>
            <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
              Again, Hard, Good, and Easy update the schedule on the server. Your queue is scoped to your user id and timezone setting: {timezone}.
            </p>
          </div>
          <div className="rounded-md border bg-muted/30 px-4 py-3 text-sm">
            <span className="font-semibold">{cards.length}</span> due now
          </div>
        </div>
      </header>

      <ReviewClient cards={cards} />

      <section className="rounded-lg border bg-card p-4 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <History className="h-5 w-5 text-primary" />
          Recent Review History
        </h2>
        <div className="mt-3 divide-y">
          {recentReviews.map((review) => (
            <div key={review.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
              <span>{review.rating.toLowerCase()}</span>
              <span className="text-muted-foreground">{review.reviewedAt.toLocaleString("en-US", { timeZone: timezone })}</span>
              {review.undo && <span className="rounded-full bg-muted px-2 py-1 text-xs">undone</span>}
            </div>
          ))}
          {recentReviews.length === 0 && <p className="py-4 text-sm text-muted-foreground">No reviews logged yet.</p>}
        </div>
      </section>
    </div>
  )
}
