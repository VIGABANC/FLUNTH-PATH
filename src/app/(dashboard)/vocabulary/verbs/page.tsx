import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft, BookOpenCheck, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/server"
import { listVerbs, type VocabularyFilters } from "@/lib/vocabulary"
import { generateVerbTenseDisplays } from "@/lib/verb-tenses"
import { CardPreviewButton } from "@/components/vocabulary/card-preview-button"

export const dynamic = "force-dynamic"

export default async function VerbAtlasPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const filters = normaliseFilters(await searchParams)
  const verbs = await listVerbs(filters)

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <header className="rounded-lg border bg-card p-5 shadow-sm">
        <Button asChild variant="ghost" size="sm" className="mb-4 gap-2">
          <Link href="/vocabulary">
            <ArrowLeft className="h-4 w-4" />
            Vocabulary
          </Link>
        </Button>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-primary">
              <BookOpenCheck className="h-4 w-4" />
              Core 100 launch set
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">Verb Atlas</h1>
            <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
              Principal forms, UK/US variant fields, patterns, examples, phrasal families, and mini tests. Tense displays are generated from principal forms and grammar rules.
            </p>
          </div>
          <Button asChild className="gap-2">
            <Link href="/vocabulary/review">
              Review Verb Cards
            </Link>
          </Button>
        </div>
      </header>

      <form className="rounded-lg border bg-card p-4 shadow-sm" action="/vocabulary/verbs">
        <div className="grid gap-3 md:grid-cols-[1.4fr_repeat(2,1fr)_auto]">
          <Input name="q" defaultValue={filters.q} placeholder="Search verb, Arabic, French..." />
          <Select name="level" label="Level" value={filters.level} options={["", "A1", "A2", "B1", "B2"]} />
          <Select name="pos" label="Regularity" value={filters.pos} options={["", "regular", "irregular"]} />
          <Button type="submit" className="gap-2">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
        </div>
      </form>

      <section className="grid gap-4">
        {verbs.map((verb) => {
          const displays = generateVerbTenseDisplays(verb)
          const meanings = Array.isArray(verb.meanings) ? verb.meanings as Array<{ definition: string }> : []
          const patterns = Array.isArray(verb.patterns) ? verb.patterns as Array<{ pattern: string; example: string }> : []
          const miniTest = Array.isArray(verb.miniTest) ? verb.miniTest as Array<{ prompt: string; answer: string }> : []

          return (
            <article key={verb.id} className="rounded-lg border bg-card p-5 shadow-sm">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-3xl font-bold">{verb.base}</h2>
                    <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">{verb.cefrLevel}</span>
                    <span className="rounded-full bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">{verb.regularity.toLowerCase()}</span>
                    <span className="rounded-full bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">{verb.transitivity.toLowerCase()}</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    UK {verb.britishIpa ?? "review pending"} · US {verb.americanIpa ?? "review pending"}
                    {verb.britishVariant && <> · UK variant: {verb.britishVariant}</>}
                    {verb.americanVariant && <> · US variant: {verb.americanVariant}</>}
                  </p>
                </div>
                <CardPreviewButton
                  label="Add to Flashcards"
                  input={{
                    type: "VERB",
                    sourceType: "VERB",
                    sourceId: verb.id,
                    verbId: verb.id,
                    front: `Give the main forms of "${verb.base}".`,
                    back: `${verb.base} / ${verb.thirdPerson} / ${verb.pastSimple} / ${verb.pastParticiple} / ${verb.presentParticiple}`,
                    hint: `${verb.regularity.toLowerCase()} | ${verb.transitivity.toLowerCase()} | Arabic: ${verb.arabicTranslation} | French: ${verb.frenchTranslation}`,
                    tags: ["verb", verb.cefrLevel, verb.regularity.toLowerCase()],
                  }}
                />
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_1fr]">
                <div className="rounded-md border p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Principal forms</p>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-5">
                    <FormCell label="Base" value={verb.base} />
                    <FormCell label="3rd" value={verb.thirdPerson} />
                    <FormCell label="Past" value={verb.pastSimple} />
                    <FormCell label="Participle" value={verb.pastParticiple} />
                    <FormCell label="-ing" value={verb.presentParticiple} />
                  </div>
                </div>
                <div className="rounded-md border p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Meanings and translations</p>
                  <ul className="mt-3 space-y-2 text-sm">
                    {meanings.slice(0, 2).map((meaning, index) => (
                      <li key={index}>{meaning.definition}</li>
                    ))}
                  </ul>
                  <p dir="rtl" className="mt-3 text-right font-semibold">{verb.arabicTranslation}</p>
                  <p className="font-semibold">{verb.frenchTranslation}</p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_1fr]">
                <div className="rounded-md border p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Generated tense display</p>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    {displays.slice(0, 6).map((display) => (
                      <div key={display.label} className="rounded-md bg-muted/40 p-3">
                        <p className="text-sm font-semibold">{display.label}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{display.formula}</p>
                        <p className="mt-2 text-sm">{display.example}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid gap-4">
                  <div className="rounded-md border p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Patterns</p>
                    <ul className="mt-3 space-y-2 text-sm">
                      {patterns.slice(0, 3).map((pattern, index) => (
                        <li key={index}>
                          <span className="font-semibold">{pattern.pattern}</span> · {pattern.example}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-md border p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Mini conjugation test</p>
                    <p className="mt-2 text-sm">{miniTest[0]?.prompt ?? `Past participle of ${verb.base}?`}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Answer: {miniTest[0]?.answer ?? verb.pastParticiple}</p>
                  </div>
                </div>
              </div>

              {verb.phrasalVerbs.length > 0 && (
                <div className="mt-4 rounded-md border p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Phrasal verbs</p>
                  <div className="mt-3 grid gap-3 md:grid-cols-3">
                    {verb.phrasalVerbs.map((phrasal) => (
                      <div key={phrasal.id} className="rounded-md bg-muted/40 p-3 text-sm">
                        <p className="font-semibold">{phrasal.phrasal}</p>
                        <p className="mt-1 text-muted-foreground">{phrasal.meaning}</p>
                        <p className="mt-2">{phrasal.example}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          )
        })}
      </section>
    </div>
  )
}

function FormCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-muted/40 p-2">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold">{value}</p>
    </div>
  )
}

function Select({ name, label, value, options }: { name: string; label: string; value?: string; options: string[] }) {
  return (
    <label className="grid gap-1 text-xs font-medium text-muted-foreground">
      {label}
      <select name={name} defaultValue={value ?? ""} className="h-10 rounded-md border bg-background px-3 text-sm text-foreground">
        {options.map((option) => (
          <option key={option || "all"} value={option}>
            {option || "All"}
          </option>
        ))}
      </select>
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
    pos: one("pos"),
  }
}
