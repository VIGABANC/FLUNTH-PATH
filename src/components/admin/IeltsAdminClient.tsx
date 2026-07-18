'use client'

import { useState } from 'react'
import { Archive, CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react'

type AdminIeltsTest = {
  id: string
  slug: string
  title: string
  testType: string
  mode: string
  status: string
  rightsStatus: string
  versions: Array<{ version: number; status: string; _count: { attempts: number } }>
}

type Props = {
  tests: AdminIeltsTest[]
  summary: Array<{ label: string; value: string | number }>
}

export function IeltsAdminClient({ tests, summary }: Props) {
  const [items, setItems] = useState(tests)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  async function act(test: AdminIeltsTest, action: 'MARK_REVIEW' | 'PUBLISH' | 'ARCHIVE' | 'ROLLBACK') {
    setBusyId(test.id)
    setMessage(null)
    const response = await fetch('/api/admin/ielts/content', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        testId: test.id,
        action,
        reason: `Phase 11 IELTS admin ${action.toLowerCase()} action`,
      }),
    })
    const body = await response.json()
    setBusyId(null)
    if (!response.ok) {
      setMessage(body.error ?? 'IELTS admin action failed.')
      return
    }
    setItems(current => current.map(item => item.id === test.id ? { ...item, status: body.test.status } : item))
    setMessage(`${action.replace('_', ' ')} applied to ${test.slug}.`)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">IELTS Content</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Original Phase 11 IELTS records, provenance and workflow controls. Scores and practice content remain unofficial.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map(item => (
          <div key={item.label} className="rounded-lg border bg-card p-4">
            <div className="text-xs font-medium uppercase text-muted-foreground">{item.label}</div>
            <div className="mt-2 text-2xl font-semibold">{item.value}</div>
          </div>
        ))}
      </div>

      {message && (
        <div className="rounded-lg border bg-muted px-4 py-3 text-sm" role="status">
          {message}
        </div>
      )}

      <div className="overflow-hidden rounded-lg border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/60 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Mode</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Latest</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map(test => (
              <tr key={test.id}>
                <td className="px-4 py-3">
                  <div className="font-medium">{test.title}</div>
                  <div className="text-xs text-muted-foreground">{test.slug}</div>
                </td>
                <td className="px-4 py-3">{test.testType.replaceAll('_', ' ')}</td>
                <td className="px-4 py-3">{test.mode.replaceAll('_', ' ')}</td>
                <td className="px-4 py-3">{test.status}</td>
                <td className="px-4 py-3">
                  v{test.versions[0]?.version ?? 1} · {test.versions[0]?._count.attempts ?? 0} attempts
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <button className="rounded-md border p-2 hover:bg-muted disabled:opacity-50" disabled={busyId === test.id} title="Mark for review" onClick={() => act(test, 'MARK_REVIEW')}>
                      <ShieldCheck className="h-4 w-4" />
                    </button>
                    <button className="rounded-md border p-2 hover:bg-muted disabled:opacity-50" disabled={busyId === test.id} title="Publish" onClick={() => act(test, 'PUBLISH')}>
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                    <button className="rounded-md border p-2 hover:bg-muted disabled:opacity-50" disabled={busyId === test.id} title="Archive" onClick={() => act(test, 'ARCHIVE')}>
                      <Archive className="h-4 w-4" />
                    </button>
                    <button className="rounded-md border p-2 hover:bg-muted disabled:opacity-50" disabled={busyId === test.id} title="Rollback latest version" onClick={() => act(test, 'ROLLBACK')}>
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
