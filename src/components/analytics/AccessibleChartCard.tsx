'use client'

import { BarChart3, Table2 } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import type { AccessibleChart } from '@/lib/analytics/types'

export function AccessibleChartCard({ chart }: { chart: AccessibleChart }) {
  const hasData = chart.series.some(series => series.data.length)
  const data = chart.series[0]?.data ?? []

  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm" aria-labelledby={`${chart.id}-title`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id={`${chart.id}-title`} className="flex items-center gap-2 text-base font-semibold tracking-tight">
            <BarChart3 className="h-4 w-4 text-primary" />
            {chart.title}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {chart.dateRange.from} to {chart.dateRange.to}
          </p>
        </div>
        <div className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
          {chart.yAxisLabel}
        </div>
      </div>

      <p className="mt-3 rounded-md bg-muted p-3 text-sm leading-6" aria-live="polite">
        {hasData ? chart.summary : chart.emptyState}
      </p>

      <div className="mt-4 h-56" role="img" aria-label={`${chart.title}. ${chart.summary}`}>
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} minTickGap={22} />
              <YAxis domain={chart.yDomain} tick={{ fontSize: 11 }} label={{ value: chart.yAxisLabel, angle: -90, position: 'insideLeft', style: { fontSize: 11 } }} />
              <Tooltip />
              {chart.series.map((series, index) => (
                <Line
                  key={series.label}
                  type="monotone"
                  dataKey="value"
                  data={series.data}
                  name={series.label}
                  stroke={index === 0 ? 'hsl(var(--primary))' : 'hsl(var(--secondary))'}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="grid h-full place-items-center rounded-md border border-dashed border-border bg-background text-sm text-muted-foreground">
            {chart.emptyState}
          </div>
        )}
      </div>

      <details className="mt-3 rounded-md border border-border bg-background p-3">
        <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium">
          <Table2 className="h-4 w-4" />
          Accessible data table
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr>
                {chart.table.columns.map(column => (
                  <th key={column} className="border-b border-border px-2 py-2 text-xs uppercase text-muted-foreground">{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chart.table.rows.length ? chart.table.rows.map((row, index) => (
                <tr key={`${chart.id}-${index}`}>
                  {row.map((cell, cellIndex) => (
                    <td key={`${chart.id}-${index}-${cellIndex}`} className="border-b border-border px-2 py-2">{cell}</td>
                  ))}
                </tr>
              )) : (
                <tr><td className="px-2 py-3 text-muted-foreground" colSpan={chart.table.columns.length}>{chart.emptyState}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  )
}
