import { PublicHero, PublicPageShell } from '@/components/public/public-shell'

export default function TermsPage() {
  return (
    <PublicPageShell>
      <PublicHero
        eyebrow="Terms"
        title="Practice estimates, not official exam results"
        body="By using FluentPath, learners understand that platform scores and readiness measures are unofficial practice estimates for study guidance."
      />
      <section className="mx-auto max-w-4xl space-y-6 px-4 py-12 text-sm leading-7 text-muted-foreground sm:px-6 lg:px-8">
        <h2 className="text-xl font-semibold text-foreground">Independent platform</h2>
        <p>FluentPath is independent and is not affiliated with or endorsed by IELTS, Cambridge, the British Council, IDP, the Council of Europe or official CEFR authorities.</p>
        <h2 className="text-xl font-semibold text-foreground">Learner responsibility</h2>
        <p>Use recommendations as study guidance. Do not treat practice scores as admission, immigration, certification or employment evidence.</p>
        <h2 className="text-xl font-semibold text-foreground">Content rights</h2>
        <p>Learning content should be original or properly licensed. Official references are used only for format and curriculum validation.</p>
      </section>
    </PublicPageShell>
  )
}
