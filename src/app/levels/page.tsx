import { InfoGrid, PublicHero, PublicPageShell } from '@/components/public/public-shell'

const levels = [
  { title: 'A1', body: 'Build everyday survival English: simple present, basic vocabulary, short listening and guided reading.' },
  { title: 'A2', body: 'Grow into routine communication with past forms, common verbs, short messages and practical conversations.' },
  { title: 'B1', body: 'Develop independence with connected speech, paragraph writing, inference and topic vocabulary.' },
  { title: 'B2', body: 'Prepare for complex reading, argument writing, fluent discussion and IELTS-style practice.' },
]

export default function LevelsPage() {
  return (
    <PublicPageShell>
      <PublicHero
        eyebrow="CEFR pathway"
        title="Practice levels are learning estimates, not official certification"
        body="FluentPath uses CEFR labels to organize practice and recommendations. Only authorized assessment bodies can award official CEFR certificates."
      />
      <InfoGrid items={levels} />
    </PublicPageShell>
  )
}
