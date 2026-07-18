import { PublicHero, PublicPageShell } from '@/components/public/public-shell'

export default function PrivacyPage() {
  return (
    <PublicPageShell>
      <PublicHero
        eyebrow="Privacy"
        title="Privacy principles for FluentPath learners"
        body="This application stores learner progress so the product can personalize practice. Private writing, speaking and assessment data should be accessed only by the learner unless explicit administrative workflows require otherwise."
      />
      <section className="mx-auto max-w-4xl space-y-6 px-4 py-12 text-sm leading-7 text-muted-foreground sm:px-6 lg:px-8">
        <h2 className="text-xl font-semibold text-foreground">Data we use</h2>
        <p>Account identity, profile preferences, learning attempts, saved words, assessment outputs and activity events may be stored to operate the learning experience.</p>
        <h2 className="text-xl font-semibold text-foreground">Access boundaries</h2>
        <p>Protected routes and APIs must use authenticated user IDs and server-side ownership checks. Browser state is treated as UI state, not authorization.</p>
        <h2 className="text-xl font-semibold text-foreground">AI features</h2>
        <p>AI features should receive only the context needed for the task. Locked IELTS tests do not reveal answer keys or provide assistance before submission.</p>
      </section>
    </PublicPageShell>
  )
}
