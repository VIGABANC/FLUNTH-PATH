import { InfoGrid, PublicHero, PublicPageShell } from '@/components/public/public-shell'

export default function FeaturesPage() {
  return (
    <PublicPageShell>
      <PublicHero
        eyebrow="Product features"
        title="A focused English-learning workspace from foundation to exam practice"
        body="FluentPath keeps learning modules separate but connected through profiles, preferences, review history and protected server routes."
      />
      <InfoGrid items={[
        { title: 'Grammar Academy', body: 'Structured lessons and exercises from A1 through B2, with later AI support clearly separated from deterministic checks.' },
        { title: 'Vocabulary and flashcards', body: 'Saved words, verb practice and review scheduling for long-term retention.' },
        { title: 'Reading Lab', body: 'Interactive passages, comprehension questions, word lookup and saved vocabulary.' },
        { title: 'Writing Coach', body: 'Task practice, immutable submissions and structured feedback for English and IELTS writing.' },
        { title: 'Listening and Speaking', body: 'Accessible audio practice, recording flows and criteria-based speaking review.' },
        { title: 'IELTS Preparation Centre', body: 'Academic and General Training practice with timed mocks and unofficial estimates.' },
      ]} />
    </PublicPageShell>
  )
}
