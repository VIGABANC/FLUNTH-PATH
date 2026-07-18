import Link from "next/link"
import { BentoCard } from "@/components/ui/stitch/BentoCard"
import { ProgressRing } from "@/components/ui/stitch/ProgressRing"

export const metadata = {
  title: "IELTS Centre — FluentPath",
  description: "Your personalized IELTS preparation dashboard with band tracking and mock tests.",
}

const sectionScores = [
  { icon: "headphones", label: "Listening", score: "7.0", weak: false },
  { icon: "menu_book",  label: "Reading",   score: "6.5", weak: false },
  { icon: "edit_square", label: "Writing",  score: "6.0", weak: true  },
  { icon: "record_voice_over", label: "Speaking", score: "6.5", weak: false },
]

export default function IELTSPage() {
  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-lg pb-24 md:pb-lg pt-4 md:pt-lg">
      {/* Page header */}
      <header className="mb-lg">
        <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary mb-2">
          IELTS Centre
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          Your personalized path to a Band 7.5
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">

        {/* Readiness Score card — col 4 */}
        <div className="col-span-1 md:col-span-4">
          <BentoCard variant="low" className="p-lg flex flex-col items-center justify-center relative overflow-hidden h-full">
            <div className="absolute top-0 end-0 p-4">
              <span className="material-symbols-outlined text-primary">trending_up</span>
            </div>

            <h2 className="font-headline-sm text-headline-sm text-on-surface mb-md self-start w-full">
              Readiness Score
            </h2>

            {/* Radial Progress */}
            <ProgressRing percent={78} size={128} strokeWidth={8} className="mb-md" />

            {/* Target / Estimate band */}
            <div className="flex w-full justify-between mt-md bg-surface-container-high p-md rounded-lg">
              <div className="flex flex-col items-center">
                <span className="font-label-md text-label-md text-on-surface-variant mb-1">TARGET</span>
                <span className="font-headline-sm text-headline-sm text-primary font-bold">7.5</span>
              </div>
              <div className="w-px bg-outline-variant mx-2" />
              <div className="flex flex-col items-center">
                <span className="font-label-md text-label-md text-on-surface-variant mb-1">ESTIMATE</span>
                <span className="font-headline-sm text-headline-sm text-on-surface font-bold">6.5</span>
              </div>
            </div>
          </BentoCard>
        </div>

        {/* Section Scores — col 8 */}
        <div className="col-span-1 md:col-span-8">
          <BentoCard variant="lowest" className="p-lg h-full">
            <h2 className="font-headline-sm text-headline-sm text-on-surface mb-md flex items-center gap-sm">
              <span className="material-symbols-outlined text-primary">bar_chart</span>
              Section Scores
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-md">
              {sectionScores.map(({ icon, label, score, weak }) => (
                weak ? (
                  <div key={label} className="bg-error-container rounded-lg p-4 flex flex-col items-center hover:shadow-md transition-shadow cursor-default border border-error relative overflow-hidden">
                    <div className="absolute top-0 end-0 w-7 h-7 bg-error text-on-error flex items-center justify-center rounded-es-lg">
                      <span className="material-symbols-outlined text-sm">priority_high</span>
                    </div>
                    <span className="material-symbols-outlined text-error mb-2">{icon}</span>
                    <span className="font-label-md text-label-md text-on-error-container mb-2">{label}</span>
                    <span className="font-headline-md text-headline-md text-on-error-container font-bold">{score}</span>
                  </div>
                ) : (
                  <div key={label} className="bg-surface-container rounded-lg p-4 flex flex-col items-center hover:shadow-md transition-shadow cursor-default border border-transparent hover:border-primary/30">
                    <span className="material-symbols-outlined text-primary mb-2">{icon}</span>
                    <span className="font-label-md text-label-md text-on-surface-variant mb-2">{label}</span>
                    <span className="font-headline-md text-headline-md text-on-surface font-bold">{score}</span>
                  </div>
                )
              ))}
            </div>
          </BentoCard>
        </div>

        {/* Action Center — full row */}
        <div className="col-span-1 md:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-gutter mt-2">

          {/* Recommended Next Step */}
          <Link href="/ielts/exam/mock-1" className="bg-primary text-on-primary rounded-xl shadow-md p-lg relative overflow-hidden flex flex-col justify-between group cursor-pointer active:scale-[0.99] transition-transform">
            {/* Decorative orb */}
            <div className="absolute -end-10 -top-10 w-40 h-40 bg-on-primary opacity-10 rounded-full group-hover:scale-110 transition-transform duration-500" />

            <div>
              <div className="flex items-center gap-sm mb-md">
                <span className="material-symbols-outlined bg-on-primary text-primary rounded-full p-1 text-sm">star</span>
                <span className="font-label-md text-label-md tracking-wider uppercase">Recommended Next Step</span>
              </div>
              <h3 className="font-headline-md text-headline-md mb-xs">
                Writing Task 2: Strategy Masterclass
              </h3>
              <p className="font-body-sm text-body-sm opacity-90 mb-md max-w-sm">
                Focus on improving argument structuring and cohesive devices to boost your writing score.
              </p>
            </div>

            <div className="flex items-center gap-sm self-start bg-on-primary text-primary px-4 py-2 rounded-full font-label-md text-label-md font-bold hover:bg-surface-container-low transition-colors">
              Start Lesson
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </div>
          </Link>

          {/* Weakness alert + Mock Test CTA */}
          <div className="flex flex-col gap-md">
            <div className="bg-error-container border-s-4 border-error rounded-e-lg p-md flex items-start gap-md">
              <span className="material-symbols-outlined text-error mt-1">warning</span>
              <div>
                <h4 className="font-headline-sm text-headline-sm text-on-error-container mb-1">Weakness Alert</h4>
                <p className="font-body-sm text-body-sm text-on-error-container/90">
                  Grammatical Accuracy in Writing. Review complex sentence structures.
                </p>
              </div>
            </div>

            <BentoCard variant="highest" className="p-lg flex-1 flex flex-col justify-center items-center text-center">
              <span className="material-symbols-outlined text-primary text-4xl mb-3">timer</span>
              <h4 className="font-headline-sm text-headline-sm text-on-surface mb-xs">
                Ready to test your progress?
              </h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-md">
                Complete a full timed mock test to recalibrate your estimated band score.
              </p>
              <Link
                href="/ielts/mock-tests"
                className="bg-primary text-on-primary px-6 py-3 rounded-full font-label-md text-label-md font-bold hover:bg-primary-container hover:text-on-primary-container transition-colors active:scale-95 w-full md:w-auto shadow-sm text-center"
              >
                Start Full Mock Test
              </Link>
            </BentoCard>
          </div>
        </div>

      </div>
    </main>
  )
}
