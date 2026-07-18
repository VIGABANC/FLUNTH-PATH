'use client'

import { Activity, Archive, Bot, CheckCircle2, Database, FileClock, History, RefreshCw, Shield, Upload, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StateBlock } from '@/components/ui/state-block'

const domains = [
  'COURSES',
  'LEVELS',
  'MODULES',
  'GRAMMAR_LESSONS',
  'EXERCISES',
  'QUESTION_BANK',
  'VOCABULARY',
  'VERBS',
  'READING_PASSAGES',
  'LISTENING_CONTENT',
  'WRITING_TASKS',
  'SPEAKING_TASKS',
  'IELTS_TESTS',
  'MEDIA_ASSETS',
  'TRANSLATIONS',
  'SOURCE_RIGHTS',
]

const statuses = ['DRAFT', 'IN_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED']
const tabs = ['Overview', 'Content', 'Review', 'Imports', 'AI ops', 'Users', 'Audit'] as const

export function Phase10AdminClient() {
  const [tab, setTab] = useState<(typeof tabs)[number]>('Overview')
  const [overview, setOverview] = useState<any>(null)
  const [content, setContent] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [aiOps, setAiOps] = useState<any>(null)
  const [audit, setAudit] = useState<any[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [contentFilter, setContentFilter] = useState({ domain: '', status: '', search: '' })

  async function load() {
    setLoading(true)
    setError('')
    try {
      const [overviewRes, contentRes, usersRes, aiRes, auditRes] = await Promise.all([
        fetch('/api/admin/phase10/overview', { cache: 'no-store' }),
        fetch(`/api/admin/phase10/content?${new URLSearchParams(Object.fromEntries(Object.entries(contentFilter).filter(([, value]) => value))).toString()}`, { cache: 'no-store' }),
        fetch('/api/admin/phase10/users', { cache: 'no-store' }),
        fetch('/api/admin/phase10/ai-ops', { cache: 'no-store' }),
        fetch('/api/admin/phase10/audit', { cache: 'no-store' }),
      ])
      if (!overviewRes.ok) throw new Error('You do not have access to the Phase 10 admin console.')
      setOverview(await overviewRes.json())
      setContent(contentRes.ok ? (await contentRes.json()).records ?? [] : [])
      setUsers(usersRes.ok ? (await usersRes.json()).users ?? [] : [])
      setAiOps(aiRes.ok ? await aiRes.json() : { aliases: [], prompts: [], metrics: [] })
      setAudit(auditRes.ok ? (await auditRes.json()).entries ?? [] : [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load admin console.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const cards = useMemo(() => [
    { label: 'Total content', value: overview?.counts?.totalContent ?? 0, icon: Database },
    { label: 'In review', value: overview?.counts?.inReview ?? 0, icon: FileClock },
    { label: 'Published', value: overview?.counts?.published ?? 0, icon: CheckCircle2 },
    { label: 'Archived', value: overview?.counts?.archived ?? 0, icon: Archive },
  ], [overview])

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">Secure administration</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">Content, roles and AI operations</h1>
            <p className="mt-2 max-w-4xl text-sm leading-6 text-muted-foreground">
              Deny-by-default permissions, immutable published versions, approved AI aliases, safe imports and append-oriented audit history.
            </p>
          </div>
          <Button variant="outline" onClick={load} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </section>

      {error ? (
        <StateBlock
          kind="unauthorized"
          title="Admin access could not be verified"
          description={error}
          action={<Button variant="outline" onClick={load}>Retry</Button>}
        />
      ) : null}

      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Admin console sections">
        {tabs.map(item => (
          <button
            key={item}
            type="button"
            role="tab"
            id={`phase10-tab-${item.toLowerCase().replaceAll(' ', '-')}`}
            aria-selected={tab === item}
            aria-controls={`phase10-panel-${item.toLowerCase().replaceAll(' ', '-')}`}
            onClick={() => setTab(item)}
            className={`cursor-pointer rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${tab === item ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground'}`}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === 'Overview' && (
        <div className="space-y-4" role="tabpanel" id="phase10-panel-overview" aria-labelledby="phase10-tab-overview">
          <div className="grid gap-3 md:grid-cols-4">
            {cards.map(card => <Metric key={card.label} {...card} />)}
          </div>
          <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><Shield className="h-5 w-5 text-primary" /> Safety rules</h2>
            <div className="mt-3 grid gap-2 md:grid-cols-2">
              {(overview?.safety ?? []).map((item: string) => <div key={item} className="rounded-md bg-muted p-3 text-sm">{item}</div>)}
            </div>
          </section>
          <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><Activity className="h-5 w-5 text-primary" /> Status counts</h2>
            <AccessibleTable columns={['Status', 'Count']} rows={Object.entries(overview?.byStatus ?? {}).map(([key, value]) => [key, String(value)])} empty="No content workflow records yet." />
          </section>
        </div>
      )}

      {tab === 'Content' && (
        <div className="space-y-4" role="tabpanel" id="phase10-panel-content" aria-labelledby="phase10-tab-content">
          <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
            <div className="grid gap-3 lg:grid-cols-[1fr_220px_220px_auto]">
              <Input placeholder="Search content" value={contentFilter.search} onChange={event => setContentFilter({ ...contentFilter, search: event.target.value })} />
              <Select value={contentFilter.domain} onChange={value => setContentFilter({ ...contentFilter, domain: value })} options={['', ...domains]} label="Domain filter" />
              <Select value={contentFilter.status} onChange={value => setContentFilter({ ...contentFilter, status: value })} options={['', ...statuses]} label="Status filter" />
              <Button variant="outline" onClick={load}>Apply</Button>
            </div>
          </section>
          <ContentCreator onDone={load} />
          <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
            <h2 className="text-lg font-semibold">Content records</h2>
            <AccessibleTable
              columns={['Title', 'Domain', 'Status', 'Version', 'Rights', 'A11y', 'Translations']}
              rows={content.map(record => [record.title, record.domain, record.status, `v${record.currentVersion}`, record.rightsStatus, record.accessibilityStatus, record.translationStatus])}
              empty="No content records match the current filters."
            />
          </section>
        </div>
      )}

      {tab === 'Review' && <div role="tabpanel" id="phase10-panel-review" aria-labelledby="phase10-tab-review"><ReviewQueue content={content} onDone={load} /></div>}
      {tab === 'Imports' && <div role="tabpanel" id="phase10-panel-imports" aria-labelledby="phase10-tab-imports"><ImportPanel /></div>}
      {tab === 'AI ops' && <div role="tabpanel" id="phase10-panel-ai-ops" aria-labelledby="phase10-tab-ai-ops"><AiOpsPanel aiOps={aiOps} onDone={load} /></div>}
      {tab === 'Users' && <div role="tabpanel" id="phase10-panel-users" aria-labelledby="phase10-tab-users"><UsersPanel users={users} onDone={load} /></div>}
      {tab === 'Audit' && (
        <section className="rounded-lg border border-border bg-card p-4 shadow-sm" role="tabpanel" id="phase10-panel-audit" aria-labelledby="phase10-tab-audit">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><History className="h-5 w-5 text-primary" /> Append-only audit history</h2>
          <AccessibleTable columns={['Time', 'Actor', 'Action', 'Target', 'Summary']} rows={audit.map(entry => [entry.createdAt, entry.actorId, entry.action, `${entry.targetType}:${entry.targetId ?? '-'}`, entry.summary])} empty="No audit events in this session." />
        </section>
      )}
    </div>
  )
}

function ContentCreator({ onDone }: { onDone: () => void }) {
  const [draft, setDraft] = useState({
    domain: 'GRAMMAR_LESSONS',
    title: 'Original FluentPath lesson',
    slug: 'original-fluentpath-lesson',
    objective: 'Learners can use the target structure in a controlled task.',
    body: 'Original lesson body.',
    explanation: 'Original explanation.',
    answerKey: '{"answer":"A"}',
    rightsStatus: 'LICENSED',
  })
  const [message, setMessage] = useState('')

  async function create() {
    const res = await fetch('/api/admin/phase10/content', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        domain: draft.domain,
        title: draft.title,
        slug: draft.slug,
        objective: draft.objective,
        body: draft.body,
        answerKey: safeJson(draft.answerKey),
        explanation: draft.explanation,
        source: { title: 'Original FluentPath authoring', publisher: 'FluentPath', rightsStatus: draft.rightsStatus, licence: 'Internal original content' },
        accessibility: { altText: 'No image used', transcript: draft.domain === 'LISTENING_CONTENT' ? 'Original transcript.' : undefined },
        translations: { fr: 'missing', ar: 'missing' },
      }),
    })
    const data = await res.json()
    setMessage(res.ok ? 'Draft created.' : data.error ?? 'Draft creation failed.')
    if (res.ok) onDone()
  }

  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <h2 className="text-lg font-semibold">Create draft</h2>
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <Select label="Domain" value={draft.domain} options={domains} onChange={value => setDraft({ ...draft, domain: value })} />
        <Input value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} aria-label="Title" />
        <Input value={draft.slug} onChange={event => setDraft({ ...draft, slug: event.target.value })} aria-label="Slug" />
        <Input value={draft.objective} onChange={event => setDraft({ ...draft, objective: event.target.value })} aria-label="Objective" />
        <Select label="Rights" value={draft.rightsStatus} options={['LICENSED', 'PUBLIC_DOMAIN', 'REFERENCE_ONLY', 'PERMISSION_REQUIRED']} onChange={value => setDraft({ ...draft, rightsStatus: value })} />
        <Input value={draft.answerKey} onChange={event => setDraft({ ...draft, answerKey: event.target.value })} aria-label="Answer key JSON" />
      </div>
      <textarea className="mt-3 min-h-24 w-full rounded-md border border-input bg-background p-3 text-sm" value={draft.body} onChange={event => setDraft({ ...draft, body: event.target.value })} aria-label="Draft body" />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button onClick={create}>Create draft</Button>
        {message ? <span className="text-sm text-muted-foreground">{message}</span> : null}
      </div>
    </section>
  )
}

function ReviewQueue({ content, onDone }: { content: any[]; onDone: () => void }) {
  const queue = content.filter(record => ['DRAFT', 'IN_REVIEW', 'APPROVED', 'SCHEDULED', 'PUBLISHED'].includes(record.status))
  async function transition(id: string, action: string, confirmation?: string) {
    await fetch('/api/admin/phase10/content', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ transition: { id, action, confirmation, comment: 'Reviewed from admin console.' } }),
    })
    onDone()
  }
  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <h2 className="text-lg font-semibold">Review workflow</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead><tr>{['Title', 'Status', 'Actions'].map(col => <th key={col} className="border-b border-border px-3 py-2 text-xs uppercase text-muted-foreground">{col}</th>)}</tr></thead>
          <tbody>
            {queue.map(record => (
              <tr key={record.id}>
                <td className="border-b border-border px-3 py-2">{record.title}</td>
                <td className="border-b border-border px-3 py-2">{record.status}</td>
                <td className="border-b border-border px-3 py-2">
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => transition(record.id, 'SUBMIT_REVIEW')}>Submit</Button>
                    <Button size="sm" variant="outline" onClick={() => transition(record.id, 'APPROVE')}>Approve</Button>
                    <Button size="sm" variant="outline" onClick={() => transition(record.id, 'PUBLISH', 'CONFIRM_PUBLISH')}>Publish</Button>
                    <Button size="sm" variant="outline" onClick={() => transition(record.id, 'ROLLBACK', 'CONFIRM_ROLLBACK')}>Rollback</Button>
                  </div>
                </td>
              </tr>
            ))}
            {!queue.length ? <tr><td className="px-3 py-4 text-muted-foreground" colSpan={3}>No review items yet.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function ImportPanel() {
  const [result, setResult] = useState('')
  async function runImport() {
    const res = await fetch('/api/admin/phase10/import', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        dryRun: true,
        rows: [{
          domain: 'VOCABULARY',
          title: '=malicious',
          slug: 'malicious-import',
          objective: 'Learners can recognise a safe imported row.',
          body: '<script>alert(1)</script>',
          source: { title: 'Original import', publisher: 'FluentPath', rightsStatus: 'PERMISSION_REQUIRED' },
        }],
      }),
    })
    setResult(JSON.stringify(await res.json(), null, 2))
  }
  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><Upload className="h-5 w-5 text-primary" /> Bulk import dry-run</h2>
      <p className="mt-2 text-sm text-muted-foreground">Imports validate required fields, rights, duplicate fingerprints and formula/HTML injection before writing data.</p>
      <Button className="mt-3" onClick={runImport}>Run sample dry-run</Button>
      {result ? <pre className="mt-3 max-h-96 overflow-auto rounded-md bg-muted p-3 text-xs">{result}</pre> : null}
    </section>
  )
}

function AiOpsPanel({ aiOps, onDone }: { aiOps: any; onDone: () => void }) {
  const [message, setMessage] = useState('')
  async function createAlias() {
    const res = await fetch('/api/admin/phase10/ai-ops', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        kind: 'alias',
        payload: {
          feature: 'TUTOR',
          alias: 'tutor-safe',
          provider: 'google',
          modelId: 'gemini-1.5-flash',
          timeoutMs: 15000,
          maxOutputTokens: 1200,
          temperature: 0.2,
          dailyLimit: 1000,
          userLimit: 50,
          rolloutPercentage: 100,
          enabled: true,
          confirmation: 'CONFIRM_AI_OPS_CHANGE',
        },
      }),
    })
    const data = await res.json()
    setMessage(res.ok ? 'Approved alias saved.' : data.error ?? 'AI operation failed.')
    if (res.ok) onDone()
  }
  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><Bot className="h-5 w-5 text-primary" /> AI operations</h2>
      <p className="mt-2 text-sm text-muted-foreground">Private prompts are redacted. Browsers configure aliases only; server allowlists provider model IDs.</p>
      <Button className="mt-3" onClick={createAlias}>Create approved tutor alias</Button>
      {message ? <p className="mt-2 text-sm text-muted-foreground">{message}</p> : null}
      <AccessibleTable columns={['Feature', 'Alias', 'Provider', 'Timeout', 'Rollout', 'Status']} rows={(aiOps?.aliases ?? []).map((alias: any) => [alias.feature, alias.alias, alias.provider, `${alias.timeoutMs}ms`, `${alias.rolloutPercentage}%`, alias.status])} empty="No AI aliases configured yet." />
    </section>
  )
}

function UsersPanel({ users, onDone }: { users: any[]; onDone: () => void }) {
  async function assignAdmin(userId: string) {
    await fetch('/api/admin/phase10/users', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind: 'role_assignment', payload: { userId, role: 'REVIEWER', reason: 'Phase 10 reviewer assignment', confirmation: 'CONFIRM_ROLE_CHANGE' } }),
    })
    onDone()
  }
  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><Users className="h-5 w-5 text-primary" /> Users and roles</h2>
      <p className="mt-2 text-sm text-muted-foreground">Passwords, tokens, private writing submissions and recordings are not exposed by default.</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead><tr>{['User', 'Status', 'Roles', 'Usage limit', 'Actions'].map(col => <th key={col} className="border-b border-border px-3 py-2 text-xs uppercase text-muted-foreground">{col}</th>)}</tr></thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td className="border-b border-border px-3 py-2">{user.email}</td>
                <td className="border-b border-border px-3 py-2">{user.status}</td>
                <td className="border-b border-border px-3 py-2">{user.roles.join(', ') || 'Learner'}</td>
                <td className="border-b border-border px-3 py-2">{user.usageLimit}</td>
                <td className="border-b border-border px-3 py-2"><Button size="sm" variant="outline" onClick={() => assignAdmin(user.id)}>Make reviewer</Button></td>
              </tr>
            ))}
            {!users.length ? <tr><td className="px-3 py-4 text-muted-foreground" colSpan={5}>No visible users.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Metric({ label, value, icon: Icon }: { label: string; value: string | number; icon: any }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium uppercase text-muted-foreground">{label}</p>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  )
}

function AccessibleTable({ columns, rows, empty }: { columns: string[]; rows: string[][]; empty: string }) {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead><tr>{columns.map(col => <th key={col} className="border-b border-border px-3 py-2 text-xs uppercase text-muted-foreground">{col}</th>)}</tr></thead>
        <tbody>
          {rows.length ? rows.map((row, index) => (
            <tr key={index}>{row.map((cell, cellIndex) => <td key={`${index}-${cellIndex}`} className="border-b border-border px-3 py-2">{cell}</td>)}</tr>
          )) : <tr><td className="px-3 py-4 text-muted-foreground" colSpan={columns.length}>{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-1 text-sm font-medium">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={event => onChange(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {options.map(option => <option key={option || 'all'} value={option}>{option || 'All'}</option>)}
      </select>
    </label>
  )
}

function safeJson(value: string) {
  try {
    return JSON.parse(value)
  } catch {
    return value
  }
}
