"use client"

import { useState } from "react"
import Link from "next/link"

const OPTIONS = [
  { letter: "A", text: "will have" },
  { letter: "B", text: "would have" },
  { letter: "C", text: "has" },
  { letter: "D", text: "had" },
]

export default function PlacementStepPage({ params }: { params: { step: string } }) {
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <div className="bg-background text-on-background min-h-dvh flex flex-col font-body-md">
      {/* Sticky Header / Progress */}
      <header className="w-full px-4 md:px-lg py-md border-b border-outline-variant bg-surface sticky top-0 z-10 flex flex-col gap-sm">
        <div className="flex items-center justify-between w-full max-w-[800px] mx-auto">
          <Link
            href="/placement"
            aria-label="Exit Test"
            className="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-xs"
          >
            <span className="material-symbols-outlined">close</span>
          </Link>
          <div className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
            Diagnostic Test
          </div>
          <div className="w-6 h-6" /> {/* spacer */}
        </div>

        <div className="w-full max-w-[800px] mx-auto mt-sm">
          <div className="flex justify-between font-label-md text-label-md text-on-surface-variant mb-xs">
            <span>Grammar &amp; Syntax</span>
            <span>Step 2 of 5</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={40}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-2 bg-surface-container-high rounded-full overflow-hidden"
          >
            <div className="h-full bg-primary rounded-full transition-all duration-500 ease-out" style={{ width: "40%" }} />
          </div>
        </div>
      </header>

      {/* Question Canvas */}
      <main className="flex-grow flex items-center justify-center p-4 md:p-lg w-full max-w-[800px] mx-auto">
        <div className="w-full flex flex-col gap-xl">
          {/* Question */}
          <section aria-live="polite" className="flex flex-col gap-md text-center md:text-start">
            <h1 className="font-headline-md text-headline-md text-on-surface">
              Select the correct word to complete the sentence:
            </h1>
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm">
              <p className="font-body-lg text-body-lg text-on-surface leading-relaxed">
                By the time we arrive at the station, the train{" "}
                <span className="inline-block border-b-2 border-primary min-w-[100px] mx-2 align-bottom h-6 text-center text-primary font-semibold">
                  {selected ?? ""}
                </span>
                {" "}already left.
              </p>
            </div>
          </section>

          {/* Options Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-sm md:gap-md">
            {OPTIONS.map(({ letter, text }) => {
              const isSelected = selected === text
              return (
                <button
                  key={letter}
                  aria-label={`Option ${letter}: ${text}`}
                  onClick={() => setSelected(text)}
                  className={`group relative flex items-center p-md rounded-lg border transition-all duration-200 text-start focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${
                    isSelected
                      ? "border-primary bg-surface-container-low ring-2 ring-primary"
                      : "bg-surface-container-lowest border-outline-variant hover:border-primary hover:shadow-md"
                  }`}
                >
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full border flex items-center justify-center me-md font-label-md text-label-md transition-colors ${
                    isSelected
                      ? "bg-primary text-on-primary border-primary"
                      : "border-outline-variant text-on-surface-variant group-hover:border-primary group-hover:text-primary"
                  }`}>
                    {letter}
                  </div>
                  <span className="font-body-md text-body-md text-on-surface flex-grow">{text}</span>
                </button>
              )
            })}
          </section>

          {/* Check Answer */}
          <div className="mt-md flex justify-end w-full">
            <button
              disabled={!selected}
              className="bg-primary text-on-primary font-label-md text-label-md px-xl py-sm md:py-md rounded-full shadow-sm hover:opacity-90 hover:shadow-md active:scale-95 transition-all duration-200 flex items-center gap-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Check Answer</span>
              <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
