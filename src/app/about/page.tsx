import { InfoGrid, PublicHero, PublicPageShell } from '@/components/public/public-shell'

export default function AboutPage() {
  return (
    <PublicPageShell>
      <PublicHero
        eyebrow="About FluentPath"
        title="A private, structured English practice platform"
        body="FluentPath is built for learners who want a clear path, honest feedback and careful separation between practice estimates and official results."
      />
      <InfoGrid items={[
        { title: 'Independent', body: 'We do not claim endorsement by official IELTS or CEFR bodies.' },
        { title: 'Evidence-oriented', body: 'Progress features are designed around attempts, mastery, reviews and clear confidence levels.' },
        { title: 'Privacy-conscious', body: 'Protected learner areas use server-side authentication and ownership checks.' },
      ]} />
    </PublicPageShell>
  )
}
