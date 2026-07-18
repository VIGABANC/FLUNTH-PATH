import { redirect } from 'next/navigation'

import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { getPlacementView } from '@/lib/placement/server'

import { PlacementTestClient } from './test-client'

export const dynamic = 'force-dynamic'

export default async function PlacementPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const profile = await prisma.userProfile.findUnique({
    where: { id: user.id },
  })

  if (!profile) redirect('/login')
  if (!profile.onboardingDone) redirect('/onboarding')
  if (profile.placementDone) redirect('/placement/result')

  const placement = await getPlacementView(user.id)

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col">
      <div className="border-b bg-muted/30 p-6">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">Phase 2 diagnostic</p>
            <h1 className="text-2xl font-bold">Placement Test</h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Original FluentPath questions estimate Grammar, Vocabulary, and Reading only. Listening, Writing, and
              Speaking stay marked as not assessed until you complete those skill-specific modules.
            </p>
          </div>
          <div className="rounded-lg border bg-card px-4 py-3 text-sm">
            <span className="font-semibold">{placement.answeredQuestionIds.length}</span> /{' '}
            <span>{placement.questions.length}</span> saved
          </div>
        </div>
      </div>

      <div className="flex-1 p-6">
        <PlacementTestClient
          attemptId={placement.attempt.id}
          questions={placement.questions}
          answeredQuestionIds={placement.answeredQuestionIds}
        />
      </div>
    </div>
  )
}
