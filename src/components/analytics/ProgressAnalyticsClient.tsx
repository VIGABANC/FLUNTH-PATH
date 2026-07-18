'use client'

import { AlertTriangle, CalendarDays, CheckCircle2, RefreshCw, Target, TrendingUp } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { AccessibleChartCard } from '@/components/analytics/AccessibleChartCard'
import { Button } from '@/components/ui/button'
import type { AnalyticsDashboard } from '@/lib/analytics/types'

const tabs = ['Overview', 'Charts', 'Weak spots', 'Mistakes', 'Evidence'] as const

export function ProgressAnalyticsClient() {
  const [dashboard, setDashboard] = useState<AnalyticsDashboard | null>(null)
  const [tab, setTab] = useState<(typeof tabs)[number]>('Overview')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/analytics/dashboard?rangeDays=28', { cache: 'no-store' })
      if (!res.ok) throw new Error('Could not load analytics.')
      setDashboard(await res.json())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load analytics.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const chartCount = dashboard?.charts.length ?? 0
  const weakCount = dashboard?.weakSpots.length ?? 0
  const evidenceSummary = useMemo(() => {
    if (!dashboard) return []
    return [
      { label: 'Metric families', value: dashboard.skillOverview.length },
      { label: 'Accessible charts', value: chartCount },
      { label: 'Calculated weak spots', value: weakCount },
      { label: 'Common mistakes', value: dashboard.commonMistakes.length },
    ]
  }, [chartCount, dashboard, weakCount])

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">Progress Analytics</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">Evidence-based learning progress</h1>
            <p className="mt-2 max-w-4xl text-sm leading-6 text-muted-foreground">
              CEFR estimates, mastery, retention, skill performance, IELTS section estimates, XP, streak and readiness are tracked separately. XP is never converted into CEFR or IELTS.
            </p>
          </div>
          <Button variant="outline" onClick={load} disabled={loading}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </section>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map(item => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`cursor-pointer rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${tab === item ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground'}`}
          >
            {item}
          </button>
        ))}
      </div>

      {loading ? <StateCard label="Loading analytics evidence..." /> : null}
      {error ? <StateCard label={error} destructive /> : null}
      {!loading && !error && dashboard ? (
        <>
          {tab === 'Overview' && (
            <div className="space-y-4">
              <div className="grid gap-3 md:grid-cols-4">
                {evidenceSummary.map(item => <Metric key={item.label} label={item.label} value={String(item.value)} />)}
              </div>
              <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
                <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
                  <h2 className="flex items-center gap-2 text-lg font-semibold">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Skill overview
                  </h2>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {dashboard.skillOverview.map(metric => (
                      <div key={metric.metric} className="rounded-md border border-border bg-background p-3">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm font-medium">{metric.label}</span>
                          <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">{metric.confidence} confidence</span>
                        </div>
                        <p className="mt-2 text-2xl font-semibold">{metric.value}</p>
                      </div>
                    ))}
                  </div>
                </section>
                <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
                  <h2 className="flex items-center gap-2 text-lg font-semibold">
                    <Target className="h-5 w-5 text-primary" />
                    Recommended next practice
                  </h2>
                  <div className="mt-4 grid gap-3">
                    {(dashboard.weakSpots[0]?.recommendedActions ?? ['Complete one mixed-skill practice session', 'Review recent mistakes', 'Keep today\'s plan realistic']).map(action => (
                      <div key={action} className="flex gap-3 rounded-md border border-border bg-background p-3 text-sm">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                        {action}
                      </div>
                    ))}
                  </div>
                </section>
              </div>
              <AccessibleChartCard chart={dashboard.charts[0]} />
            </div>
          )}

          {tab === 'Charts' && (
            <div className="grid gap-4 xl:grid-cols-2">
              {dashboard.charts.map(chart => <AccessibleChartCard key={chart.id} chart={chart} />)}
            </div>
          )}

          {tab === 'Weak spots' && (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {dashboard.weakSpots.length ? dashboard.weakSpots.map(spot => (
                <section key={spot.id} className="rounded-lg border border-border bg-card p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold">{spot.conceptId ?? spot.skill}</h3>
                    <span className={`rounded-md px-2 py-1 text-xs font-semibold ${spot.severity === 'high' ? 'bg-destructive/10 text-destructive' : spot.severity === 'medium' ? 'bg-accent/10 text-amber-700' : 'bg-muted text-muted-foreground'}`}>
                      {spot.severity}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{spot.evidenceCount} evidence item(s) · {spot.confidence} confidence · {spot.recentTrend}</p>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                    {spot.reasons.map(reason => <li key={reason}>{reason}</li>)}
                  </ul>
                  <div className="mt-3 space-y-2">
                    {spot.recommendedActions.map(action => <div key={action} className="rounded-md bg-muted p-2 text-sm">{action}</div>)}
                  </div>
                </section>
              )) : <StateCard label="No weak spots yet. FluentPath needs more evidence before diagnosing one." />}
            </div>
          )}

          {tab === 'Mistakes' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <ListCard title="Common mistakes" items={dashboard.commonMistakes.map(item => `${item.label}: ${item.count} time(s), latest ${item.latestAt.slice(0, 10)}`)} empty="No repeated mistake patterns yet." />
              <ListCard title="Strong areas" items={dashboard.strongAreas} empty="No strong-area evidence yet." />
              <ListCard title="Weak areas" items={dashboard.weakAreas} empty="No weak areas have crossed the evidence threshold." />
            </div>
          )}

          {tab === 'Evidence' && (
            <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <CalendarDays className="h-5 w-5 text-primary" />
                Measurement boundaries
              </h2>
              <p className="mt-3 rounded-md bg-muted p-3 text-sm leading-6">{dashboard.metricSeparationNotice}</p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Every chart includes a date range, clear labels, empty state, accessible summary and table alternative. Weak spots are deterministic and require minimum evidence.
              </p>
            </section>
          )}
        </>
      ) : null}
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <p className="text-xs font-medium uppercase text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  )
}

function StateCard({ label, destructive = false }: { label: string; destructive?: boolean }) {
  return (
    <div className={`rounded-lg border p-5 text-sm ${destructive ? 'border-destructive/40 bg-destructive/10 text-destructive' : 'border-border bg-card text-muted-foreground'}`}>
      <AlertTriangle className="mr-2 inline h-4 w-4" />
      {label}
    </div>
  )
}

function ListCard({ title, items, empty }: { title: string; items: string[]; empty: string }) {
  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-3 grid gap-2">
        {items.length ? items.map(item => <div key={item} className="rounded-md bg-muted p-3 text-sm">{item}</div>) : <p className="text-sm text-muted-foreground">{empty}</p>}
      </div>
    </section>
  )
}
