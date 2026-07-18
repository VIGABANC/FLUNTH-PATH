import Link from "next/link"
import { BentoCard } from "@/components/ui/stitch/BentoCard"

export const dynamic = "force-dynamic"

export default async function GrammarLessonPage({ params }: { params: { lessonId: string } }) {
  // Wait for dynamic params resolution if needed in Next.js 15+
  const lessonId = params.lessonId

  // Static mock data for now, as requested
  return (
    <main className="flex-grow flex flex-col items-center pb-24 md:pb-8 w-full">
      {/* Lesson Header */}
      <div className="w-full max-w-3xl mb-lg">
        <div className="flex items-center gap-3 mb-xs text-start">
          <Link href="/academy" className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer p-1 rounded-full hover:bg-surface-container flex items-center justify-center">
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </Link>
          <span className="bg-primary-container text-on-primary-container font-label-md text-label-md px-3 py-1 rounded-full uppercase tracking-wider">
            B1 Intermediate
          </span>
          <span className="flex items-center text-on-surface-variant font-body-sm text-body-sm gap-1">
            <span className="material-symbols-outlined text-[16px]">schedule</span> 15 mins
          </span>
        </div>
        
        <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface dark:text-inverse-on-surface text-start">
          The Present Perfect
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-xs text-start">
          Master connecting the past to the present.
        </p>
        
        {/* Progress Bar */}
        <div className="w-full bg-surface-container-high rounded-full h-2 mt-md overflow-hidden">
          <div className="bg-secondary h-2 rounded-full w-1/3 transition-all duration-500"></div>
        </div>
      </div>

      {/* Section 1: Explanation */}
      <section className="w-full max-w-3xl mb-lg">
        <BentoCard variant="lowest" className="p-lg group hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-md">
            <h2 className="font-headline-md text-headline-md text-primary flex items-center gap-sm">
              <span className="material-symbols-outlined">lightbulb</span> The Rule
            </h2>
            {/* Translation Toggle */}
            <div className="flex bg-surface-container rounded-full p-1">
              <button className="px-3 py-1 rounded-full font-label-md text-label-md bg-surface-container-lowest text-on-surface shadow-sm transition-colors">EN</button>
              <button className="px-3 py-1 rounded-full font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-colors">FR</button>
              <button className="px-3 py-1 rounded-full font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-colors">AR</button>
            </div>
          </div>
          
          <div className="space-y-md font-body-md text-body-md text-on-surface text-start">
            <p>We use the Present Perfect to talk about actions that happened in the past but have a connection to the present.</p>
            
            <div className="bg-surface-container p-md rounded-lg border-l-4 border-primary">
              <p className="font-bold mb-1 text-on-surface">Form:</p>
              <p className="font-mono text-primary bg-surface px-2 py-1 rounded inline-block text-sm">
                Subject + has/have + Past Participle
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-md mt-md">
              <div className="bg-surface p-md rounded-lg border border-outline-variant">
                <span className="block text-secondary font-bold mb-1">Example:</span>
                <p className="italic">"I have visited Paris three times."</p>
                <p className="text-sm text-on-surface-variant mt-1">(Focus on the experience, not exactly when it happened.)</p>
              </div>
            </div>
          </div>
        </BentoCard>
      </section>

      {/* Section 2: Exercises */}
      <section className="w-full max-w-3xl space-y-lg text-start">
        <h3 className="font-headline-sm text-headline-sm text-on-surface border-b border-outline-variant pb-xs">Practice</h3>
        
        {/* Exercise 1: Sentence Ordering (Drag/Drop style) */}
        <BentoCard variant="lowest" className="p-lg">
          <div className="flex items-center gap-sm mb-md">
            <span className="bg-surface-variant text-on-surface-variant font-label-md text-label-md px-2 py-1 rounded">1/2</span>
            <h4 className="font-headline-sm text-headline-sm">Build the sentence</h4>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant mb-md">Arrange the words to form a correct Present Perfect sentence.</p>
          
          {/* Target Area */}
          <div className="w-full min-h-[60px] bg-surface-container-low border-2 border-dashed border-outline-variant rounded-lg p-sm flex flex-wrap gap-2 items-center mb-md">
            <span className="text-outline-variant text-sm italic ml-2">Drop words here...</span>
          </div>
          
          {/* Word Chips */}
          <div className="flex flex-wrap gap-3">
            {['finished', 'have', 'already', 'They', 'homework.', 'their'].map(word => (
              <button 
                key={word}
                className="bg-primary-container text-on-primary-container px-4 py-2 rounded-full font-body-md text-body-md shadow-sm hover:-translate-y-1 transition-transform cursor-grab active:cursor-grabbing border border-primary/20"
              >
                {word}
              </button>
            ))}
          </div>
        </BentoCard>

        {/* Exercise 2: Multiple Choice */}
        <BentoCard variant="lowest" className="p-lg opacity-60 pointer-events-none">
          <div className="flex items-center gap-sm mb-md">
            <span className="bg-surface-variant text-on-surface-variant font-label-md text-label-md px-2 py-1 rounded">2/2</span>
            <h4 className="font-headline-sm text-headline-sm text-on-surface-variant">Select the correct form</h4>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant mb-md">She _____ sushi before.</p>
          
          <div className="space-y-3">
            {['has never ate', 'have never eaten', 'has never eaten'].map((option, idx) => (
              <label key={idx} className="flex items-center p-4 border border-outline-variant rounded-lg bg-surface">
                <input className="w-5 h-5 text-primary border-outline focus:ring-primary" name="ex2" type="radio" />
                <span className="ml-3 font-body-md text-body-md">{option}</span>
              </label>
            ))}
          </div>
        </BentoCard>

        <div className="flex justify-end mt-md">
          <button className="bg-primary text-on-primary font-label-md text-label-md px-8 py-3 rounded-full shadow-md hover:bg-primary-container transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
            Check Answer
          </button>
        </div>
      </section>

      {/* Floating AI Tutor Button */}
      <button className="fixed bottom-20 md:bottom-8 right-4 md:right-8 bg-tertiary-container text-on-tertiary-container p-4 rounded-full shadow-lg hover:scale-105 transition-transform z-50 flex items-center gap-2 group cursor-pointer focus:outline-none focus:ring-2 focus:ring-tertiary">
        <span className="material-symbols-outlined text-[28px]">smart_toy</span>
        <span className="hidden group-hover:inline-block font-label-md text-label-md pr-2 transition-all">Ask AI Tutor</span>
      </button>
    </main>
  )
}
