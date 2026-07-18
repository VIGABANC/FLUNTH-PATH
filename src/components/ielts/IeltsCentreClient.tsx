'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { BarChart3, BookOpenCheck, ClipboardList, GraduationCap, History, ListChecks, Mic, PenLine, Timer, TriangleAlert, Target, Info, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { IeltsMockVersion, IeltsStrategyLesson, IeltsTestType } from '@/lib/ielts/types'

type Dashboard = {
  targetBand: number
  latestCompleteMockEstimate: number | null
  confidence: string
  daysToTarget: number
  scoreHistory: Array<{ label: string; overall: number | null; readiness: number }>
  weakQuestionTypes: string[]
  timingIssues: string[]
  recommendedNextPractice: string[]
  readinessScore: number
  readinessExplanation: string
  unofficialNotice: string
}

type Content = {
  mocks: IeltsMockVersion[]
  lessons: IeltsStrategyLesson[]
  questionTypes: string[]
  unofficialNotice: string
}

const tabs = ['Dashboard', 'Format', 'Strategies', 'Training', 'Practice', 'Mocks', 'Mistakes', 'History', 'Readiness'] as const

export function IeltsCentreClient() {
  const [testType, setTestType] = useState<IeltsTestType>('ACADEMIC')
  const [tab, setTab] = useState<(typeof tabs)[number]>('Dashboard')
  const [content, setContent] = useState<Content | null>(null)
  const [dashboard, setDashboard] = useState<Dashboard | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setError('')
    Promise.all([
      fetch(`/api/ielts/content?testType=${testType}`).then(res => res.json()),
      fetch(`/api/ielts/dashboard?testType=${testType}`).then(res => res.json()),
    ])
      .then(([nextContent, nextDashboard]) => {
        if (!cancelled) {
          setContent(nextContent)
          setDashboard(nextDashboard)
        }
      })
      .catch((err: Error) => { if (!cancelled) setError(err.message) })
    return () => { cancelled = true }
  }, [testType])

  const currentMock = content?.mocks[0]
  const lessonsBySkill = useMemo(() => {
    const grouped = new Map<string, IeltsStrategyLesson[]>()
    for (const lesson of content?.lessons ?? []) {
      const key = lesson.skill
      grouped.set(key, [...(grouped.get(key) ?? []), lesson])
    }
    return grouped
  }, [content])

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-16 animate-in fade-in">
      <header className="space-y-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary mb-3">
              <Target className="h-4 w-4" />
              IELTS Preparation Centre
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground">Academic & General Training</h1>
            <p className="mt-2 max-w-3xl text-lg text-muted-foreground leading-relaxed">
              Original FluentPath mock tests, timed section practice, strategy lessons and readiness analytics. FluentPath is independent; results are unofficial practice estimates.
            </p>
          </div>
          
          <div className="flex items-center rounded-xl border border-border bg-muted/30 p-1.5 w-full lg:w-auto shrink-0 shadow-sm">
            {(['ACADEMIC', 'GENERAL_TRAINING'] as IeltsTestType[]).map(type => (
              <button
                key={type}
                type="button"
                onClick={() => setTestType(type)}
                className={`flex-1 min-h-[44px] rounded-lg px-6 text-sm font-bold transition-all duration-200 ${
                  testType === type 
                    ? 'bg-background text-primary shadow-sm ring-1 ring-border' 
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                {type === 'ACADEMIC' ? 'Academic' : 'General Training'}
              </button>
            ))}
          </div>
        </div>
        
        {/* Horizontal scrollable tabs with hidden scrollbar */}
        <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="flex gap-2 overflow-x-auto pb-4 custom-scrollbar snap-x">
            {tabs.map(item => (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={`snap-start min-h-11 shrink-0 rounded-full px-5 text-sm font-semibold transition-all duration-200 ${
                  tab === item 
                    ? 'bg-primary text-primary-foreground shadow-sm' 
                    : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </header>

      {error && <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-5 text-sm font-medium text-destructive flex items-center gap-3"><TriangleAlert className="h-5 w-5" />{error}</div>}
      
      {!content || !dashboard ? (
        <div className="rounded-3xl border-2 border-dashed border-border bg-card p-12 text-center text-muted-foreground flex flex-col items-center justify-center animate-pulse">
          <Target className="h-12 w-12 text-muted-foreground/30 mb-4" />
          <h3 className="text-xl font-bold text-foreground">Loading IELTS Centre...</h3>
          <p className="text-sm mt-2">Preparing your tailored analytics and content</p>
        </div>
      ) : null}

      {content && dashboard && tab === 'Dashboard' && (
        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="grid gap-6 sm:grid-cols-2">
            <Metric icon={GraduationCap} label="Target Band" value={dashboard.targetBand.toFixed(1)} highlight />
            <Metric icon={BarChart3} label="Latest Mock Estimate" value={dashboard.latestCompleteMockEstimate?.toFixed(1) ?? 'Not complete'} />
            <Metric icon={ListChecks} label="Readiness Score" value={`${dashboard.readinessScore}/100`} />
            <Metric icon={Timer} label="Days to Target" value={String(dashboard.daysToTarget)} />
            
            <Panel title="Weak Question Types" icon={TriangleAlert} className="sm:col-span-2 border-destructive/20 bg-destructive/5">
              <div className="flex flex-wrap gap-2">
                {dashboard.weakQuestionTypes.map(type => <span key={type} className="rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-destructive-foreground">{type}</span>)}
              </div>
            </Panel>
          </div>
          
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-gradient-to-br from-card to-primary/5 p-6 shadow-sm h-full flex flex-col">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 rounded-xl bg-primary/20 text-primary">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-foreground">Recommended Next Practice</h2>
              </div>
              <div className="grid gap-3 flex-1">
                {dashboard.recommendedNextPractice.map(item => (
                  <div key={item} className="flex items-start gap-3 rounded-xl bg-background/80 p-4 border border-border/50 shadow-sm">
                     <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                     <span className="text-sm font-medium leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-sm text-muted-foreground p-4 bg-background rounded-xl border border-border/50 italic leading-relaxed">
                {dashboard.readinessExplanation}
              </p>
            </div>
          </div>
        </section>
      )}

      {content && tab === 'Format' && (
        <section className="grid gap-6 lg:grid-cols-2">
          {[
            ['Listening', HeadphonesIcon, 'Shared for Academic and General Training. Four parts, 40 questions, objective conversion per mock version.'],
            ['Reading', BookOpenCheck, testType === 'ACADEMIC' ? 'Academic Reading uses analytical and informational passages.' : 'General Training Reading uses social, workplace and community texts.'],
            ['Writing', PenLine, testType === 'ACADEMIC' ? 'Task 1 chart/process/map summary plus Task 2 essay. Task 2 has double weight.' : 'Task 1 letter plus Task 2 essay. Task 2 has double weight.'],
            ['Speaking', Mic, 'Shared three-part speaking practice using the Phase 7 Speaking Studio scoring system.'],
          ].map(([title, IconComponent, body]) => (
            <div key={title as string} className="rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:border-primary/30 flex gap-5">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <IconComponent className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold mb-2">{title as string}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">{body as string}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {content && tab === 'Strategies' && (
        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[...lessonsBySkill.values()].flat().map((lesson, idx) => (
            <article key={lesson.slug} className="group rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:border-primary/50 flex flex-col h-full">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <BookOpenCheck className="h-3 w-3" /> {lesson.skill}
                </div>
                <span className="flex items-center gap-1 text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full"><Timer className="h-3 w-3"/> {lesson.minutes} min</span>
              </div>
              <h2 className="text-xl font-bold leading-tight mb-3 group-hover:text-primary transition-colors">{lesson.title}</h2>
              <p className="text-sm text-muted-foreground mb-6 line-clamp-2">{lesson.summary}</p>
              
              <div className="mt-auto pt-5 border-t border-border/50">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Key Steps</h4>
                <ol className="space-y-2.5">
                  {lesson.steps.slice(0, 3).map((step, i) => (
                    <li key={step} className="text-sm flex gap-3">
                      <span className="font-mono font-bold text-muted-foreground/60">{i+1}.</span>
                      <span className="font-medium text-foreground">{step}</span>
                    </li>
                  ))}
                  {lesson.steps.length > 3 && (
                     <li className="text-sm font-semibold text-primary pt-1">+{lesson.steps.length - 3} more steps</li>
                  )}
                </ol>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Additional tabs rendering ... (similar updates to rounded-2xl, shadow-sm, premium icons) */}
      {content && tab === 'Training' && (
        <section className="rounded-2xl border border-border bg-card p-8 shadow-sm">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold">Reusable accessible question-type renderers</h2>
            <p className="mt-2 text-base text-muted-foreground leading-relaxed">Each type has explicit answer rules and can be used in Listening or Reading where appropriate.</p>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {content.questionTypes.map(type => (
              <div key={type} className="flex items-center justify-center rounded-xl bg-muted/50 p-4 text-sm font-bold text-center border border-border/50 hover:bg-muted transition-colors capitalize">
                {type.toLowerCase().replaceAll('_', ' ')}
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'Practice' && (
        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <PracticeCard icon={HeadphonesIcon} title="Listening Practice" href="/listening" body="Reuse Phase 7 accessible audio player and IELTS-style listening." />
          <PracticeCard icon={BookOpenCheck} title="Reading Practice" href="/reading" body={`${testType === 'ACADEMIC' ? 'Academic' : 'General Training'} reading drills and timed sections.`} />
          <PracticeCard icon={PenLine} title="Writing Practice" href="/writing" body="Reuse Writing Coach. Task 2 receives twice the weight of Task 1." />
          <PracticeCard icon={Mic} title="Speaking Practice" href="/speaking" body="Reuse Speaking Studio with IELTS criteria and private recordings." />
        </section>
      )}

      {content && tab === 'Mocks' && (
        <section className="grid gap-6">
          {content.mocks.map(mock => (
            <div key={mock.slug} className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm overflow-hidden relative">
              <div className="absolute inset-0 z-0 opacity-[0.02] pointer-events-none bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary via-background to-background"></div>
              
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                    Version {mock.version}
                  </div>
                  <h2 className="text-3xl font-bold tracking-tight">{mock.title}</h2>
                  <p className="mt-2 text-sm text-muted-foreground max-w-xl leading-relaxed">{mock.rightsSummary}</p>
                </div>
                <Link href={`/ielts/exam/${mock.slug}`} className="shrink-0">
                  <Button size="lg" className="rounded-full shadow-sm w-full lg:w-auto h-12 px-8 text-base font-bold">Start locked exam mode</Button>
                </Link>
              </div>
              
              <div className="relative z-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-6 border-t border-border/50">
                {mock.sections.map((section, idx) => (
                  <div key={section.id} className="rounded-xl bg-muted/40 p-4 border border-border/50">
                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Part {idx + 1}</div>
                    <p className="text-base font-bold mb-1 line-clamp-1">{section.title}</p>
                    <p className="text-sm font-semibold text-primary flex items-center gap-1.5"><Timer className="w-3.5 h-3.5" /> {section.durationMinutes} minutes</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {tab === 'Mistakes' && <SimpleList title="Mistake Review" icon={TriangleAlert} items={dashboard?.weakQuestionTypes.map(type => `Redo two ${type} questions and explain each wrong option.`) ?? []} />}
      {tab === 'History' && <SimpleList title="Score History" icon={History} items={dashboard?.scoreHistory.map(item => `${item.label}: overall ${item.overall ?? 'incomplete'}, readiness ${item.readiness}/100`) ?? ['No complete mocks yet.']} />}
      {tab === 'Readiness' && <SimpleList title="Readiness Plan" icon={ListChecks} items={dashboard?.recommendedNextPractice ?? []} />}

      <footer className="rounded-2xl border border-border bg-muted/40 p-5 text-sm font-medium text-muted-foreground flex items-center gap-3">
        <Info className="w-5 h-5 shrink-0" />
        <span className="leading-relaxed">{dashboard?.unofficialNotice ?? content?.unofficialNotice}</span>
      </footer>
    </div>
  )
}

function HeadphonesIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
    </svg>
  )
}

function Metric({ icon: Icon, label, value, highlight = false, className = '' }: { icon: any; label: string; value: string, highlight?: boolean, className?: string }) {
  return (
    <div className={`rounded-2xl border p-6 shadow-sm flex flex-col justify-between ${highlight ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border'} ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <p className={`text-sm font-bold uppercase tracking-wider ${highlight ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>{label}</p>
        <div className={`p-2 rounded-xl ${highlight ? 'bg-primary-foreground/20' : 'bg-primary/10 text-primary'}`}>
           <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="text-4xl font-black tracking-tight">{value}</p>
    </div>
  )
}

function Panel({ title, icon: Icon, children, className = '' }: { title: string; icon: any; children: React.ReactNode, className?: string }) {
  return (
    <div className={`rounded-2xl border border-border bg-card p-6 shadow-sm ${className}`}>
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2 rounded-xl bg-muted">
           <Icon className="h-5 w-5 text-foreground" />
        </div>
        <h2 className="text-lg font-bold">{title}</h2>
      </div>
      <div>{children}</div>
    </div>
  )
}

function PracticeCard({ icon: Icon, title, body, href }: { icon: any; title: string; body: string; href: string }) {
  return (
    <Link href={href} className="group rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:border-primary/50 flex flex-col h-full">
      <div className="p-3 rounded-2xl bg-primary/10 text-primary w-fit mb-5 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
         <Icon className="h-6 w-6" />
      </div>
      <h2 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{title}</h2>
      <p className="text-sm text-muted-foreground leading-relaxed flex-1">{body}</p>
    </Link>
  )
}

function SimpleList({ title, icon: Icon, items }: { title: string; icon: any; items: string[] }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
           <Icon className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-bold">{title}</h2>
      </div>
      <div className="grid gap-3">
        {items.length ? items.map((item, i) => (
          <div key={item} className="flex gap-4 rounded-xl bg-muted/40 p-4 border border-border/50">
             <span className="font-mono font-bold text-muted-foreground mt-0.5">{i+1}.</span>
             <span className="text-base font-medium leading-relaxed">{item}</span>
          </div>
        )) : <div className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground font-medium">No data yet. Complete more exercises to populate this section.</div>}
      </div>
    </section>
  )
}
