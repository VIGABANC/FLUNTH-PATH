import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { skillLabel, type PlacementSkillEstimate } from '@/lib/placement/scoring'

export const dynamic = 'force-dynamic'

export default async function PlacementResultPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const [profile, result] = await Promise.all([
    prisma.userProfile.findUnique({ where: { id: user.id } }),
    prisma.placementTestResult.findFirst({
      where: { userId: user.id },
      orderBy: { completedAt: 'desc' },
    }),
  ])

  if (!profile) redirect('/login')
  if (!profile.onboardingDone) redirect('/onboarding')
  if (!result) redirect('/placement')

  const estimates = result.skillEstimates as unknown as PlacementSkillEstimate[]

  return (
    <div className="mx-auto max-w-6xl space-y-8 pt-4">
      <section className="rounded-2xl border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">Placement complete</p>
            <h1 className="mt-1 text-3xl font-bold">Start at {result.recommendedStart ?? result.overallCefr}</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              FluentPath is independent. These results are unofficial practice estimates, not official CEFR or IELTS
              certification.
            </p>
          </div>
          <div className="rounded-xl bg-primary/10 px-5 py-4 text-center">
            <div className="text-3xl font-bold text-primary">{result.overallCefr}</div>
            <div className="text-xs font-medium text-muted-foreground">overall practice estimate</div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Summary label="Confidence" value={result.confidence} />
          <Summary label="Evidence count" value={`${result.evidenceCount} answers`} />
          <Summary label="Completed" value={result.completedAt.toLocaleDateString()} />
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {estimates.map((estimate) => (
          <article key={estimate.skill} className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">{skillLabel(estimate.skill)}</h2>
              {estimate.status === 'estimated' ? (
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-amber-600" />
              )}
            </div>
            {estimate.status === 'estimated' ? (
              <>
                <div className="mt-4 text-3xl font-bold">{estimate.level}</div>
                <p className="text-sm text-muted-foreground">
                  {estimate.scorePercent}% from {estimate.evidenceCount} question{estimate.evidenceCount === 1 ? '' : 's'}.
                </p>
                <div className="mt-4 space-y-2 text-sm">
                  <ConceptList title="Strengths" items={estimate.strengths} empty="No clear strength yet." />
                  <ConceptList title="Focus next" items={estimate.gaps} empty="No clear gap yet." />
                </div>
              </>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                Not assessed in this placement test. Complete the dedicated {skillLabel(estimate.skill)} module to add
                evidence for this skill.
              </p>
            )}
          </article>
        ))}
      </section>

      <section className="rounded-2xl border bg-card p-6 shadow-sm">
        <h2 className="text-xl font-semibold">What to do next</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <NextStep title="Follow today's plan" body="Your dashboard now prioritizes the weakest assessed area." href="/dashboard" />
          <NextStep title="Review vocabulary" body="Build retention with short daily flashcard sessions." href="/vocabulary" />
          <NextStep title="Try Reading Lab" body="Continue adding evidence for reading skill growth." href="/reading" />
        </div>
      </section>
    </div>
  )
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-background p-4">
      <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1 text-lg font-semibold capitalize">{value}</div>
    </div>
  )
}

function ConceptList({ title, items, empty }: { title: string; items: string[]; empty: string }) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</div>
      <p className="mt-1 text-muted-foreground">{items.length ? items.join(', ').replaceAll('-', ' ') : empty}</p>
    </div>
  )
}

function NextStep({ title, body, href }: { title: string; body: string; href: string }) {
  return (
    <Link className="group rounded-xl border p-4 transition hover:border-primary hover:bg-muted/40" href={href}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">{title}</h3>
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
    </Link>
  )
}
