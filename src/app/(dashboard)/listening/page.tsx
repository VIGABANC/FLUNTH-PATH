import Link from "next/link"
import { BentoCard } from "@/components/ui/stitch/BentoCard"

export const metadata = {
  title: "Listening Lab — FluentPath",
  description: "Practice English listening comprehension with authentic audio clips and interactive exercises.",
}

// Static waveform bar heights (decorative)
const waveformBars = [2, 4, 6, 10, 8, 5, 3, 7, 11, 9, 12, 8, 4, 6, 8, 5, 7, 4, 2, 6, 9, 7]

export default function ListeningLabPage() {
  return (
    <main className="flex-grow w-full max-w-[1280px] mx-auto px-4 md:px-lg py-xl flex flex-col gap-xl pb-24 md:pb-xl">
      {/* Header */}
      <div className="flex flex-col gap-sm">
        <div className="inline-flex items-center gap-xs text-primary font-label-md text-label-md">
          <span className="material-symbols-outlined text-sm">school</span>
          <span>Unit 4: Advanced Comprehension</span>
        </div>
        <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface">
          Sustainable Urban Living
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
          Listen to the interview regarding new city planning initiatives and answer the questions below.
        </p>
      </div>

      {/* Audio Player Card */}
      <section aria-label="Audio player">
        <BentoCard variant="lowest" className="p-md md:p-lg flex flex-col gap-md shadow-lg">
          <div className="flex flex-col md:flex-row items-center gap-md">
            {/* Play Controls */}
            <div className="flex items-center gap-md shrink-0">
              <button
                aria-label="Play audio"
                className="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center hover:opacity-90 transition-all active:scale-95 shadow-md"
              >
                <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
              </button>
              <button aria-label="Replay 10 seconds" className="p-2 text-on-surface-variant hover:text-primary transition-colors">
                <span className="material-symbols-outlined">replay_10</span>
              </button>
            </div>

            {/* Waveform & Progress */}
            <div className="flex-grow w-full flex flex-col gap-sm">
              {/* Decorative waveform */}
              <div aria-hidden="true" className="h-12 w-full flex items-end gap-[3px] opacity-70">
                {waveformBars.map((h, i) => (
                  <div
                    key={i}
                    className={`w-1 rounded-t ${i < 13 ? 'bg-primary' : 'bg-outline-variant'}`}
                    style={{ height: `${h * 4}px` }}
                  />
                ))}
              </div>

              <div className="flex justify-between items-center font-label-md text-label-md text-on-surface-variant">
                <span aria-label="Current time 1 minute 24 seconds">01:24</span>
                <span aria-label="Total time 5 minutes 30 seconds">05:30</span>
              </div>
            </div>

            {/* Speed toggle */}
            <div className="shrink-0">
              <button
                aria-label="Playback speed 1.0x"
                className="px-3 py-1 rounded-full bg-surface-container hover:bg-surface-variant text-on-surface-variant font-label-md text-label-md transition-colors flex items-center gap-1"
              >
                1.0x <span className="material-symbols-outlined text-sm">speed</span>
              </button>
            </div>
          </div>

          {/* Transcript Toggle */}
          <div className="mt-sm pt-sm border-t border-outline-variant flex justify-end">
            <div className="relative group">
              <button
                aria-disabled="true"
                disabled
                className="text-on-surface-variant flex items-center gap-xs font-label-md text-label-md opacity-50 cursor-not-allowed"
              >
                <span className="material-symbols-outlined">lock</span>
                Show Transcript
              </button>
              <span className="absolute bottom-full start-0 mb-2 w-max px-3 py-1 bg-inverse-surface text-inverse-on-surface rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" role="tooltip">
                Submit answers to unlock
              </span>
            </div>
          </div>
        </BentoCard>
      </section>

      {/* Questions + Sidebar */}
      <div className="flex flex-col md:flex-row gap-xl w-full">
        {/* Questions column */}
        <div className="flex-grow flex flex-col gap-lg">
          <h2 className="font-headline-md text-headline-md text-on-surface border-b border-outline-variant pb-sm">
            Comprehension Questions
          </h2>

          {/* Q1 — Multiple Choice */}
          <fieldset className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant p-lg hover:border-primary/40 transition-colors">
            <legend className="sr-only">Question 1</legend>
            <div className="flex gap-sm mb-md">
              <span aria-hidden="true" className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center font-headline-sm text-headline-sm text-primary shrink-0">
                1
              </span>
              <p className="font-body-lg text-body-lg text-on-surface mt-1">
                What is the primary motivation mentioned by the mayor for implementing the 'Green Corridors' project?
              </p>
            </div>
            <div className="flex flex-col gap-sm">
              {[
                "To increase tourist footfall in the downtown area.",
                "To reduce urban heat islands and improve air quality.",
                "To provide a direct route for a new light rail system.",
              ].map((opt, i) => (
                <label
                  key={i}
                  className={`flex items-center gap-md p-3 rounded-lg border cursor-pointer transition-colors group relative ${i === 1 ? 'border-primary bg-primary-container/20' : 'border-outline-variant hover:bg-surface-container-low'}`}
                >
                  <input className="w-5 h-5 text-primary border-outline focus:ring-primary" name="q1" type="radio" defaultChecked={i === 1} />
                  <span className={`font-body-md text-body-md ${i === 1 ? 'text-on-surface font-semibold' : 'text-on-surface-variant'}`}>{opt}</span>
                  {i === 1 && <span className="absolute end-0 top-0 bottom-0 w-1 bg-primary rounded-e-lg" />}
                </label>
              ))}
            </div>
          </fieldset>

          {/* Q2 — Fill in the blank */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant p-lg hover:border-primary/40 transition-colors">
            <div className="flex gap-sm mb-md">
              <span aria-hidden="true" className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center font-headline-sm text-headline-sm text-primary shrink-0">
                2
              </span>
              <p className="font-body-lg text-body-lg text-on-surface mt-1">
                Complete the sentence based on the audio clip.
              </p>
            </div>
            <p className="font-body-lg text-body-lg text-on-surface leading-relaxed">
              The chief architect noted that traditional concrete structures act as{" "}
              <input
                aria-label="Fill in the blank"
                className="mx-2 w-48 border-b-2 border-outline-variant bg-transparent focus:border-primary focus:outline-none text-center font-body-md text-body-md text-primary pb-1 transition-colors"
                placeholder="type your answer here"
                type="text"
              />
              , which traps the heat during the summer months.
            </p>
          </div>
        </div>

        {/* Progress Sidebar */}
        <aside className="w-full md:w-80 shrink-0">
          <div className="sticky top-24">
            <BentoCard variant="lowest" className="p-lg flex flex-col gap-md shadow-md">
              <h3 className="font-headline-sm text-headline-sm text-on-surface">Activity Progress</h3>
              <div className="flex flex-col gap-xs">
                <div className="flex justify-between font-label-md text-label-md text-on-surface-variant">
                  <span>Questions Answered</span>
                  <span>1 / 2</span>
                </div>
                <div className="w-full h-2 bg-surface-container-high rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: "50%" }} />
                </div>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant italic">
                Listen carefully to the audio to complete all questions before submitting.
              </p>
              <button className="w-full py-3 bg-primary text-on-primary rounded-full font-label-md text-label-md hover:opacity-90 focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors active:scale-95 shadow-sm">
                Submit Answers
              </button>
            </BentoCard>
          </div>
        </aside>
      </div>
    </main>
  )
}
