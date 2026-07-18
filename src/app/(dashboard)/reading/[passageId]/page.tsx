import Link from "next/link"
import { BentoCard } from "@/components/ui/stitch/BentoCard"

export const metadata = {
  title: "Reading Lab — FluentPath",
  description: "Build reading comprehension with annotated passages, vocabulary popovers, and interactive questions.",
}

const passageText = [
  `As global populations continue to surge, the concept of urban living is undergoing a radical transformation. The traditional model of a city, characterized by sprawling concrete and heavy reliance on fossil fuels, is becoming obsolete. Instead, urban planners and environmentalists are championing the development of sustainable cities—metropolitan areas designed with environmental impact at the forefront.`,
  `A key element of these future cities is the integration of green infrastructure. This approach goes beyond simply planting more trees; it involves creating cohesive ecosystems within urban environments. This includes extensive networks of parks, living roofs, and urban forests that not only enhance air quality but also mitigate the urban heat island effect, providing natural cooling systems for densely populated areas.`,
  `Furthermore, transportation networks are being reimagined. The emphasis is shifting away from private, combustion-engine vehicles towards comprehensive public transit systems, cycling lanes, and pedestrian-friendly zones. Smart grids are being deployed to optimize energy distribution, largely sourced from renewable inputs like solar and wind. By embracing these holistic strategies, sustainable cities aim to create resilient, livable environments that can adapt to the challenges of climate change while fostering robust economic growth.`,
]

export default function ReadingLabPage({ params }: { params: { passageId: string } }) {
  return (
    <div className="flex max-w-[1280px] mx-auto w-full">
      {/* Desktop Left Sidebar Nav */}
      <aside className="hidden md:flex flex-col bg-surface-container-high shadow-xl h-[calc(100vh-4rem)] w-72 sticky top-16 transition-all duration-300 ease-in-out shrink-0">
        <div className="p-md border-b border-outline-variant">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full overflow-hidden bg-surface-variant border border-outline-variant flex items-center justify-center">
              <span className="material-symbols-outlined text-on-surface-variant">person</span>
            </div>
            <div>
              <h2 className="font-headline-sm text-headline-sm text-primary">Daily Goal: 85%</h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant">B2 Upper Intermediate</p>
              <p className="font-label-md text-label-md text-outline">IELTS Focus</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 py-md">
          <ul className="space-y-1 pe-4">
            {[
              { icon: "library_books", label: "Lesson Library", href: "/academy" },
              { icon: "school", label: "IELTS Prep", href: "/ielts" },
              { icon: "auto_stories", label: "Reading Lab", href: "/reading", active: true },
              { icon: "smart_toy", label: "AI Tutor", href: "/ai-tutor" },
            ].map(({ icon, label, href, active }) => (
              <li key={label}>
                <Link
                  href={href}
                  className={`flex items-center gap-4 px-6 py-3 transition-colors rounded-e-full ${
                    active
                      ? "bg-primary-container text-on-primary-container font-bold"
                      : "text-on-surface-variant hover:bg-surface-variant"
                  }`}
                >
                  <span className="material-symbols-outlined">{icon}</span>
                  <span className="font-body-md text-body-md">{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 px-4 md:px-lg py-lg md:py-xl overflow-y-auto pb-24 md:pb-xl">
        {/* Progress Indicator */}
        <div className="mb-lg max-w-3xl mx-auto">
          <div className="flex justify-between items-end mb-2">
            <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Lesson Progress</span>
            <span className="font-body-sm text-body-sm text-primary font-medium">60%</span>
          </div>
          <div className="w-full h-2 bg-surface-variant rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: "60%" }} />
          </div>
        </div>

        {/* Passage Meta */}
        <div className="max-w-3xl mx-auto mb-xl">
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md">B2</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">450 Words</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">schedule</span>
              4 min read
            </span>
          </div>
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-md">
            The Future of Sustainable Cities
          </h1>
        </div>

        {/* Passage Canvas */}
        <article className="max-w-3xl mx-auto bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant p-lg md:p-xl relative mb-2xl leading-relaxed">
          {passageText.map((para, i) => (
            <p key={i} className="font-body-lg text-body-lg text-on-surface mb-6 last:mb-0">
              {i === 1 ? (
                <>
                  A key element of these future cities is the integration of green{" "}
                  <span className="relative inline-block cursor-pointer text-primary border-b-2 border-primary border-dashed hover:bg-surface-variant transition-colors">
                    infrastructure
                  </span>
                  . This approach goes beyond simply planting more trees; it involves creating cohesive ecosystems within urban environments. This includes extensive networks of parks, living roofs, and urban forests that not only enhance air quality but also mitigate the urban heat island effect, providing natural cooling systems for densely populated areas.
                </>
              ) : para}
            </p>
          ))}
        </article>

        {/* Comprehension Question */}
        <div className="max-w-3xl mx-auto bg-surface-container rounded-xl p-lg border border-outline-variant mb-xl">
          <div className="flex items-center gap-3 mb-md">
            <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined">quiz</span>
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface">Comprehension Check</h3>
          </div>
          <p className="font-body-lg text-body-lg text-on-surface mb-md font-medium">
            According to the text, why is urban planning critical?
          </p>
          <div className="space-y-3">
            {[
              { text: "To increase the use of fossil fuels.", correct: false },
              { text: "To design metropolitan areas with environmental impact at the forefront.", correct: true },
              { text: "To build more sprawling concrete structures.", correct: false },
            ].map(({ text, correct }, i) => (
              <label
                key={i}
                className={`flex items-center p-4 rounded-lg border cursor-pointer transition-colors ${
                  correct
                    ? "border-2 border-primary bg-primary-fixed-dim/30"
                    : "border-outline-variant hover:bg-surface-variant"
                }`}
              >
                <input className="form-radio text-primary focus:ring-primary h-5 w-5 border-outline" name="q1" type="radio" defaultChecked={correct} />
                <span className={`ml-3 font-body-md text-body-md ${correct ? "text-on-surface font-medium" : "text-on-surface"}`}>
                  {text}
                </span>
              </label>
            ))}
          </div>
          <div className="mt-xl flex justify-end">
            <button className="bg-primary text-on-primary px-6 py-2 rounded-full font-body-md text-body-md font-medium hover:opacity-90 transition-colors shadow-sm">
              Submit Answer
            </button>
          </div>
        </div>
      </main>

      {/* Floating Toolbar */}
      <div className="fixed end-6 bottom-24 md:bottom-12 md:end-12 flex flex-col gap-3 z-40">
        <button title="Increase Text Size" className="w-12 h-12 bg-surface-container-high text-on-surface rounded-full shadow-lg border border-outline-variant flex items-center justify-center hover:bg-surface-variant transition-colors">
          <span className="material-symbols-outlined">text_increase</span>
        </button>
        <button title="Decrease Text Size" className="w-12 h-12 bg-surface-container-high text-on-surface rounded-full shadow-lg border border-outline-variant flex items-center justify-center hover:bg-surface-variant transition-colors">
          <span className="material-symbols-outlined">text_decrease</span>
        </button>
        <button title="Narrate Passage" className="w-14 h-14 bg-primary text-on-primary rounded-full shadow-lg flex items-center justify-center hover:opacity-90 transition-transform hover:scale-105 active:scale-95">
          <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
        </button>
        <button title="Ask AI Tutor" className="w-12 h-12 bg-tertiary-container text-on-tertiary-container rounded-full shadow-lg flex items-center justify-center hover:opacity-90 transition-colors mt-2">
          <span className="material-symbols-outlined">smart_toy</span>
        </button>
      </div>
    </div>
  )
}
