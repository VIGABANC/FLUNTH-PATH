import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getVocabularyFacets, listVocabulary, type VocabularyFilters } from "@/lib/vocabulary"
import { saveWordAction } from "@/app/(dashboard)/vocabulary/actions"
import { AutomaticCardPanel } from "@/components/vocabulary/automatic-card-panel"
import { CardPreviewButton } from "@/components/vocabulary/card-preview-button"

export const dynamic = "force-dynamic"

export default async function VocabularyPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const params = await searchParams
  const filters = normaliseFilters(params)
  const [entries, facets] = await Promise.all([listVocabulary(user.id, filters), getVocabularyFacets(user.id)])

  return (
    <div className="mx-auto flex max-w-container-max flex-col gap-lg animate-in fade-in">
      <header className="flex flex-col gap-md md:flex-row md:items-end md:justify-between text-start">
        <div>
          <div className="inline-flex items-center gap-sm rounded-full bg-primary/10 px-3 py-1 font-label-md text-label-sm uppercase tracking-wider text-primary mb-sm">
            <span className="material-symbols-outlined text-[14px]">layers</span>
            Phase 4
          </div>
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface dark:text-inverse-on-surface tracking-tight">Vocabulary Builder</h1>
          <p className="mt-xs max-w-2xl font-body-md text-body-md text-on-surface-variant">
            Sense-based A1-B2 vocabulary with original definitions, Arabic and French support, source metadata, and FSRS card actions.
          </p>
        </div>
        <div className="flex flex-wrap gap-sm">
          <Link href="/vocabulary/verbs" className="inline-flex items-center justify-center border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md px-6 py-3 rounded-full hover:bg-surface-container transition-colors shadow-sm active:scale-95">
            <span className="material-symbols-outlined me-2 text-[18px]">bookmark</span>
            Verb Atlas
          </Link>
          <Link href="/vocabulary/review" className="inline-flex items-center justify-center bg-primary text-on-primary font-label-md text-label-md px-6 py-3 rounded-full hover:bg-primary-container transition-colors shadow-sm active:scale-95">
            <span className="material-symbols-outlined me-2 text-[18px]">psychology</span>
            Review Cards
          </Link>
        </div>
      </header>

      <form className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-md shadow-sm text-start" action="/vocabulary">
        <div className="grid gap-md lg:grid-cols-[1.5fr_repeat(6,1fr)_auto]">
          <label className="relative flex items-center">
            <span className="absolute left-3 material-symbols-outlined text-on-surface-variant">search</span>
            <input 
              name="q" 
              defaultValue={filters.q} 
              placeholder="Search headword..." 
              className="w-full pl-10 pr-4 py-2 h-11 border border-outline-variant rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder-outline focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow"
            />
          </label>
          <Select name="level" label="Level" value={filters.level} options={["", "A1", "A2", "B1", "B2"]} />
          <Select name="theme" label="Theme" value={filters.theme} options={["", ...facets.themes]} />
          <Select name="pos" label="Part" value={filters.pos} options={["", ...facets.parts]} />
          <Select name="frequency" label="Frequency" value={filters.frequency} options={["", ...facets.bands]} />
          <Select name="academic" label="Academic" value={filters.academic} options={["", "yes"]} />
          <Select name="saved" label="Saved" value={filters.saved} options={["", "yes", "no"]} />
          <button type="submit" className="inline-flex items-center justify-center bg-primary text-on-primary font-label-md text-label-md h-11 px-4 rounded-xl shadow-sm self-end hover:bg-primary-container transition-colors cursor-pointer active:scale-95">
            <span className="material-symbols-outlined me-2 text-[18px]">filter_alt</span>
            Filter
          </button>
        </div>
      </form>

      <div className="grid gap-lg lg:grid-cols-[1fr_320px]">
        <section className="grid gap-md">
          {entries.map((entry) => {
            const primarySense = entry.senses[0]
            const saved = entry.savedBy.length > 0

            return (
              <article key={entry.id} className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-lg shadow-sm transition-all hover:shadow-md text-start">
                <div className="flex flex-col gap-md md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-sm">
                      <h2 className="font-headline-md text-headline-md font-bold text-on-surface dark:text-inverse-on-surface">{entry.headword}</h2>
                      <span className="rounded-full bg-primary/10 px-3 py-1 font-label-md text-label-sm text-primary">{entry.cefrLevel}</span>
                      <span className="rounded-full bg-surface-container px-3 py-1 font-label-md text-label-sm text-on-surface-variant">{entry.partOfSpeech}</span>
                      {entry.frequencyBand && <span className="rounded-full bg-surface-container px-3 py-1 font-label-md text-label-sm text-on-surface-variant">{entry.frequencyBand}</span>}
                    </div>
                    <p className="mt-sm font-body-sm text-body-sm text-on-surface-variant flex flex-wrap items-center gap-sm">
                      <span className="font-semibold text-on-surface bg-surface-container px-2 py-0.5 rounded-md">Lemma: {entry.lemma}</span> 
                      <span>UK <span className="font-mono bg-surface-container px-1 rounded">{entry.britishIpa ?? "review pending"}</span></span> 
                      <span>US <span className="font-mono bg-surface-container px-1 rounded">{entry.americanIpa ?? "review pending"}</span></span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-sm">
                    <form action={saveWordAction}>
                      <input type="hidden" name="wordId" value={entry.id} />
                      <input type="hidden" name="senseId" value={primarySense?.id ?? ""} />
                      <input type="hidden" name="mastery" value="LEARNING" />
                      <button type="submit" className={`inline-flex items-center justify-center border border-outline-variant rounded-full h-10 px-4 gap-sm font-label-md text-label-md cursor-pointer transition-colors active:scale-95 ${saved ? 'bg-primary-container text-on-primary-container border-transparent' : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container'}`}>
                        <span className={`material-symbols-outlined text-[18px] ${saved ? 'icon-fill' : ''}`}>bookmark</span>
                        {saved ? "Saved" : "Save"}
                      </button>
                    </form>
                    <CardPreviewButton
                      input={{
                        type: "VOCABULARY",
                        sourceType: primarySense ? "VOCABULARY_SENSE" : "VOCABULARY_ENTRY",
                        sourceId: entry.id,
                        sourceSenseId: primarySense?.id,
                        vocabularyWordId: entry.id,
                        vocabularySenseId: primarySense?.id,
                        front: entry.headword,
                        back: primarySense?.definition ?? entry.simpleDefinition,
                        hint: `${entry.cefrLevel} ${entry.partOfSpeech} | Arabic: ${primarySense?.arabicTranslation ?? entry.arabicTranslation} | French: ${primarySense?.frenchTranslation ?? entry.frenchTranslation}`,
                        tags: ["vocabulary", entry.cefrLevel, ...entry.topicTags.slice(0, 3)],
                      }}
                    />
                  </div>
                </div>

                <div className="mt-lg grid gap-lg md:grid-cols-[1.5fr_1fr]">
                  <div className="space-y-md">
                    <div>
                      <p className="font-label-md text-label-sm uppercase tracking-wider text-on-surface-variant mb-xs">Definition</p>
                      <p className="font-body-lg text-body-lg leading-relaxed text-on-surface">{primarySense?.definition ?? entry.simpleDefinition}</p>
                    </div>
                    <div className="rounded-xl border border-outline-variant bg-surface-container-low p-md border-l-4 border-l-primary">
                      <p className="font-label-md text-label-sm uppercase tracking-wider text-on-surface-variant mb-xs">Example</p>
                      <p className="font-body-md text-body-md italic leading-relaxed text-on-surface">"{primarySense?.originalExample ?? entry.originalExamples[0]}"</p>
                    </div>
                  </div>
                  <div className="grid gap-md">
                    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-md shadow-sm">
                      <p className="font-label-md text-label-sm uppercase tracking-wider text-on-surface-variant mb-sm">Translations</p>
                      <p dir="rtl" className="text-right font-headline-sm text-headline-sm font-bold text-on-surface mb-sm">{primarySense?.arabicTranslation ?? entry.arabicTranslation}</p>
                      <p className="font-body-lg text-body-lg font-medium text-on-surface">{primarySense?.frenchTranslation ?? entry.frenchTranslation}</p>
                    </div>
                    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-md shadow-sm">
                      <p className="font-label-md text-label-sm uppercase tracking-wider text-on-surface-variant mb-sm">Tags & Relevance</p>
                      <div className="flex flex-wrap gap-xs">
                        {entry.topicTags.map((tag) => (
                          <span key={tag} className="rounded-md bg-surface-container px-2.5 py-1 font-body-sm text-label-sm text-on-surface-variant">{tag}</span>
                        ))}
                        {entry.academicRelevance > 0 && <span className="rounded-md bg-secondary-container px-2.5 py-1 font-label-md text-label-sm text-on-secondary-container">Academic</span>}
                        {entry.ieltsRelevance > 0 && <span className="rounded-md bg-tertiary-container px-2.5 py-1 font-label-md text-label-sm text-on-tertiary-container">IELTS</span>}
                      </div>
                    </div>
                  </div>
                </div>

                <footer className="mt-lg border-t border-outline-variant pt-md font-body-sm text-label-sm text-on-surface-variant">
                  Source: {entry.sourceName} &bull; Rights: {entry.rightsStatus.replaceAll("_", " ").toLowerCase()} &bull; Original FluentPath examples only.
                </footer>
              </article>
            )
          })}
          {entries.length === 0 && (
            <div className="rounded-2xl border border-outline-variant bg-surface-container-low p-12 flex flex-col items-center justify-center text-center">
              <span className="material-symbols-outlined text-[48px] text-on-surface-variant mb-md opacity-50">layers</span>
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">No matches found</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant max-w-sm mt-xs">Try adjusting your filters or search query to find vocabulary entries.</p>
            </div>
          )}
        </section>

        <aside className="space-y-md text-start">
          <div className="rounded-2xl border border-outline-variant bg-surface-container-low p-lg shadow-sm">
            <p className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Saved words</p>
            <p className="mt-sm font-display-lg text-display-lg font-black text-on-surface tracking-tight">{facets.savedCount}</p>
            <p className="mt-sm font-body-sm text-body-sm text-on-surface-variant leading-relaxed">Saved status and mastery filters use your personal learner profile.</p>
          </div>
          <AutomaticCardPanel />
        </aside>
      </div>
    </div>
  )
}

function Select({ name, label, value, options }: { name: string; label: string; value?: string; options: string[] }) {
  return (
    <label className="grid gap-sm font-label-md text-label-sm uppercase tracking-wider text-on-surface-variant">
      {label}
      <div className="relative">
        <select 
          name={name} 
          defaultValue={value ?? ""} 
          className="h-11 w-full appearance-none rounded-xl border border-outline-variant bg-surface-container-low px-4 pr-10 font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow cursor-pointer"
        >
          {options.map((option) => (
            <option key={option || "all"} value={option}>
              {option || "All"}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant flex items-center">
          <span className="material-symbols-outlined text-[18px]">expand_more</span>
        </div>
      </div>
    </label>
  )
}

function normaliseFilters(params: Record<string, string | string[] | undefined>): VocabularyFilters {
  const one = (key: string) => {
    const value = params[key]
    return Array.isArray(value) ? value[0] : value
  }
  return {
    q: one("q"),
    level: one("level"),
    theme: one("theme"),
    pos: one("pos"),
    frequency: one("frequency"),
    academic: one("academic"),
    ielts: one("ielts"),
    saved: one("saved"),
    mastery: one("mastery"),
  }
}

