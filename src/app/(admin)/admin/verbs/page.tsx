'use client'

import { useEffect, useState, useCallback } from 'react'
import { Search, ChevronLeft, ChevronRight, Check, X, Loader2 } from 'lucide-react'

type VerbEntry = {
  id: string
  base: string
  slug: string
  cefrLevel: string
  regularity: string
  transitivity: string
  contentStatus: string
  thirdPerson: string
  pastSimple: string
  pastParticiple: string
  presentParticiple: string
  britishIpa: string | null
  americanIpa: string | null
  updatedAt: string
}

type Filters = {
  search: string
  cefrLevel: string
  contentStatus: string
  regularity: string
  page: number
}

export default function AdminVerbsPage() {
  const [entries, setEntries] = useState<VerbEntry[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [filters, setFilters] = useState<Filters>({
    search: '',
    cefrLevel: '',
    contentStatus: '',
    regularity: '',
    page: 1,
  })

  const PAGE_SIZE = 20

  const fetchEntries = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filters.search) params.set('search', filters.search)
    if (filters.cefrLevel) params.set('cefrLevel', filters.cefrLevel)
    if (filters.contentStatus) params.set('contentStatus', filters.contentStatus)
    if (filters.regularity) params.set('regularity', filters.regularity)
    params.set('page', String(filters.page))
    params.set('pageSize', String(PAGE_SIZE))

    const res = await fetch(`/api/admin/verbs?${params}`)
    if (res.ok) {
      const data = await res.json()
      setEntries(data.entries)
      setTotal(data.total)
    }
    setLoading(false)
  }, [filters])

  useEffect(() => { fetchEntries() }, [fetchEntries])

  const handleStatusChange = async (id: string, newStatus: string) => {
    setSaving(id)
    await fetch(`/api/admin/verbs`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, contentStatus: newStatus }),
    })
    setSaving(null)
    fetchEntries()
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      DRAFT: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
      REVIEW: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
      PUBLISHED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
      ARCHIVED: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    }
    return (
      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${colors[status] || ''}`}>
        {status}
      </span>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Verb Atlas Review</h1>
        <p className="text-sm text-muted-foreground">Review conjugations, pronunciation, and approve verb entries.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search base form..."
            value={filters.search}
            onChange={(e) => setFilters(f => ({ ...f, search: e.target.value, page: 1 }))}
            className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm outline-none focus:border-primary"
          />
        </div>
        <select
          value={filters.cefrLevel}
          onChange={(e) => setFilters(f => ({ ...f, cefrLevel: e.target.value, page: 1 }))}
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
        >
          <option value="">All Levels</option>
          <option value="A1">A1</option>
          <option value="A2">A2</option>
          <option value="B1">B1</option>
          <option value="B2">B2</option>
        </select>
        <select
          value={filters.regularity}
          onChange={(e) => setFilters(f => ({ ...f, regularity: e.target.value, page: 1 }))}
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
        >
          <option value="">All Types</option>
          <option value="REGULAR">Regular</option>
          <option value="IRREGULAR">Irregular</option>
        </select>
        <select
          value={filters.contentStatus}
          onChange={(e) => setFilters(f => ({ ...f, contentStatus: e.target.value, page: 1 }))}
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
        >
          <option value="">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="REVIEW">Review</option>
          <option value="PUBLISHED">Published</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left">
              <th className="px-4 py-3 font-semibold text-muted-foreground">Base</th>
              <th className="px-4 py-3 font-semibold text-muted-foreground">Forms</th>
              <th className="px-4 py-3 font-semibold text-muted-foreground">CEFR</th>
              <th className="px-4 py-3 font-semibold text-muted-foreground">Type</th>
              <th className="px-4 py-3 font-semibold text-muted-foreground">IPA</th>
              <th className="px-4 py-3 font-semibold text-muted-foreground">Status</th>
              <th className="px-4 py-3 font-semibold text-muted-foreground text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
                  Loading...
                </td>
              </tr>
            ) : entries.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">No verbs found.</td>
              </tr>
            ) : (
              entries.map((entry) => (
                <tr key={entry.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3 font-medium text-foreground">{entry.base}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                    {entry.pastSimple} / {entry.pastParticiple}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">{entry.cefrLevel}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium ${entry.regularity === 'IRREGULAR' ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground'}`}>
                      {entry.regularity}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                    {entry.britishIpa || entry.americanIpa || '—'}
                  </td>
                  <td className="px-4 py-3">{statusBadge(entry.contentStatus)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {entry.contentStatus !== 'PUBLISHED' && (
                        <button
                          onClick={() => handleStatusChange(entry.id, 'PUBLISHED')}
                          disabled={saving === entry.id}
                          className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
                          title="Approve"
                        >
                          {saving === entry.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                        </button>
                      )}
                      {entry.contentStatus !== 'ARCHIVED' && (
                        <button
                          onClick={() => handleStatusChange(entry.id, 'ARCHIVED')}
                          disabled={saving === entry.id}
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                          title="Archive"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Showing {(filters.page - 1) * PAGE_SIZE + 1}–{Math.min(filters.page * PAGE_SIZE, total)} of {total}</span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
              disabled={filters.page <= 1}
              className="rounded-lg p-2 hover:bg-muted disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 font-medium">{filters.page} / {totalPages}</span>
            <button
              onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
              disabled={filters.page >= totalPages}
              className="rounded-lg p-2 hover:bg-muted disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
