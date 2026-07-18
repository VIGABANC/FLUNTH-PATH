"use client"

import { useState } from "react"
import Link from "next/link"

export default function FlashcardsPage() {
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <div className="bg-background text-on-background min-h-dvh flex flex-col font-body-md">
      {/* Focused Header */}
      <header className="w-full max-w-[1280px] mx-auto px-4 md:px-lg h-16 flex items-center justify-between shrink-0">
        {/* Exit */}
        <Link
          href="/vocabulary"
          aria-label="Exit review session"
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-low transition-colors text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <span className="material-symbols-outlined">close</span>
        </Link>

        {/* Progress bar */}
        <div className="flex-1 max-w-md mx-4 md:mx-gutter flex flex-col gap-sm">
          <div className="flex justify-between items-center font-label-md text-label-md text-on-surface-variant">
            <span>12 Cards Left</span>
            <span>80%</span>
          </div>
          <div className="h-2 w-full bg-surface-container-high rounded-full overflow-hidden">
            <div className="h-full bg-secondary rounded-full transition-all duration-500" style={{ width: "80%" }} />
          </div>
        </div>

        {/* Undo */}
        <button
          aria-label="Undo last review"
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-low transition-colors text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <span className="material-symbols-outlined">undo</span>
        </button>
      </header>

      {/* Flashcard Stage */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 md:px-lg flex flex-col justify-center items-center py-xl">
        {/* Card */}
        <div className="w-full max-w-xl aspect-[3/4] md:aspect-video relative rounded-xl shadow-xl border border-outline-variant bg-surface-container-lowest flex flex-col hover:-translate-y-1 transition-transform duration-300">
          {/* Front: word */}
          <div className="flex-1 flex flex-col justify-center items-center p-xl border-b border-outline-variant/30 text-center relative">
            <span className="absolute top-md start-md font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
              Target Word
            </span>
            <button className="absolute top-md end-md text-on-surface-variant hover:text-primary transition-colors" aria-label="Pronounce word">
              <span className="material-symbols-outlined">volume_up</span>
            </button>
            <h2 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-sm">
              Resilient
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant font-mono">/rɪˈzɪl.jənt/</p>
          </div>

          {/* Back: definition + example */}
          <div className="flex-1 flex flex-col justify-center p-xl bg-surface-container-low rounded-b-xl">
            <div className="max-w-md mx-auto w-full space-y-md">
              <div>
                <span className="font-label-md text-label-md text-primary font-semibold mb-xs block">Definition</span>
                <p className="font-body-md text-body-md text-on-surface">
                  Able to withstand or recover quickly from difficult conditions.
                </p>
              </div>
              <div>
                <span className="font-label-md text-label-md text-secondary font-semibold mb-xs block">Example</span>
                <p className="font-body-md text-body-md text-on-surface-variant italic">
                  "The local economy has proven surprisingly <strong className="text-on-surface font-semibold">resilient</strong> in the face of global challenges."
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Rating buttons */}
        <div className="w-full max-w-xl mt-xl grid grid-cols-4 gap-sm md:gap-md">
          {[
            { label: "Again", time: "< 1m", cls: "bg-error-container hover:bg-error-container/80 focus:ring-error", textCls: "text-on-error-container", subCls: "text-on-error-container/70" },
            { label: "Hard",  time: "12m",   cls: "bg-surface-variant hover:bg-surface-variant/80 border border-outline-variant/50 focus:ring-primary", textCls: "text-on-surface", subCls: "text-on-surface-variant" },
            { label: "Good",  time: "1d",    cls: "bg-secondary-container hover:bg-secondary-container/80 focus:ring-secondary", textCls: "text-on-secondary-container", subCls: "text-on-secondary-container/70" },
            { label: "Easy",  time: "4d",    cls: "bg-primary hover:bg-primary-container focus:ring-primary-container shadow-sm", textCls: "text-on-primary", subCls: "text-on-primary/70" },
          ].map(({ label, time, cls, textCls, subCls }) => (
            <button
              key={label}
              onClick={() => setSelected(label)}
              className={`flex flex-col items-center justify-center gap-xs py-md px-sm rounded-xl transition-colors focus:outline-none focus:ring-2 group ${cls} ${selected === label ? "ring-2" : ""}`}
            >
              <span className={`font-headline-sm text-headline-sm group-active:scale-95 transition-transform ${textCls}`}>{label}</span>
              <span className={`font-label-md text-label-md ${subCls}`}>{time}</span>
            </button>
          ))}
        </div>
      </main>
    </div>
  )
}
