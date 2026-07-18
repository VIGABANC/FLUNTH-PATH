import Link from 'next/link'
import { PublicFooter, PublicHeader } from '@/components/public/public-shell'

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-on-background font-body-md antialiased flex flex-col">
      <PublicHeader />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-outline-variant bg-gradient-to-br from-primary/10 via-background to-secondary/5 py-20 text-start">
        <div className="mx-auto grid max-w-container-max gap-lg px-margin-mobile md:px-gutter lg:grid-cols-[1.05fr_0.95fr] w-full">
          <div>
            <p className="font-label-md text-label-md uppercase tracking-wider text-primary mb-md">CEFR A1-B2 and IELTS practice</p>
            <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface dark:text-inverse-on-surface tracking-tight mb-md leading-tight">
              FluentPath
            </h1>
            <p className="font-body-lg text-body-lg leading-relaxed text-on-surface-variant max-w-2xl">
              Build English fluency through structured grammar, vocabulary, reading, writing, listening, speaking and IELTS preparation. Results are practice estimates, never official certifications.
            </p>
            <div className="mt-lg flex flex-wrap gap-sm">
              <Link href="/register" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-on-primary hover:bg-primary-container transition-colors shadow-sm active:scale-95">
                Start free 
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
              <Link href="/features" className="inline-flex min-h-12 items-center rounded-full border border-outline-variant bg-surface-container-lowest px-6 text-sm font-semibold text-on-surface hover:bg-surface-container transition-colors shadow-sm active:scale-95">
                Explore features
              </Link>
            </div>
          </div>
          <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-lg shadow-xl relative overflow-hidden">
            <div className="grid gap-md">
              {[
                ['learning_path', 'Learning path', 'A1 to B2 modules with safe placement and daily plans.'],
                ['school', 'IELTS centre', 'Academic and General Training practice with unofficial estimates.'],
                ['psychology', 'AI support', 'Contextual explanations with privacy boundaries and locked-test restrictions.'],
              ].map(([icon, title, body]) => (
                <div key={title} className="rounded-xl bg-surface-container-low p-md flex items-start gap-md text-start">
                  <span className="material-symbols-outlined text-primary text-[24px] mt-0.5">{icon}</span>
                  <div>
                    <h2 className="font-headline-sm text-[16px] text-on-surface font-semibold">{title}</h2>
                    <p className="mt-xs font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="mx-auto grid max-w-container-max gap-md px-margin-mobile md:px-gutter py-12 md:grid-cols-2 lg:grid-cols-4 w-full">
        {[
          { icon: 'book_5', title: 'Complete skills', body: 'Grammar, vocabulary, reading, writing, listening and speaking in one learner workspace.' },
          { icon: 'grid_view', title: 'Structured path', body: 'CEFR levels, daily targets and review loops keep practice focused.' },
          { icon: 'translate', title: 'Arabic/French support', body: 'Translation preferences are controlled by the learner and never used as a score shortcut.' },
          { icon: 'verified_user', title: 'Private by design', body: 'Learner data is server-scoped, with role checks and protected routes.' },
        ].map(item => (
          <article key={item.title} className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-lg text-start flex flex-col justify-between shadow-sm">
            <div>
              <span className="material-symbols-outlined text-primary text-[28px]">{item.icon}</span>
              <h2 className="mt-md font-headline-sm text-headline-sm text-on-surface font-semibold">{item.title}</h2>
              <p className="mt-sm font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{item.body}</p>
            </div>
          </article>
        ))}
      </section>
      <PublicFooter />
    </div>
  )
}

