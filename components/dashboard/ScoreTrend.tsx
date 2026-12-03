'use client'

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { subjectLabel } from '@/lib/constants/exams'
import { formatShortDate } from '@/lib/format'

export interface TrendPoint {
  date: string
  score: number
  subject: string
}

/**
 * Single-series line of score per test, oldest → newest.
 * Hover shows date, subject and score; a visually-hidden table carries the same data.
 */
export function ScoreTrend({ data }: { data: TrendPoint[] }) {
  const points = data.map((d, i) => ({ ...d, i: i + 1 }))
  return (
    <figure>
      <div className="h-56 w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="0" />
            <XAxis
              dataKey="i"
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
              tickFormatter={(i: number) => (points[i - 1] ? formatShortDate(points[i - 1].date) : '')}
              minTickGap={24}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 50, 100]}
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
              tickFormatter={(v: number) => `${v}%`}
            />
            <Tooltip
              cursor={{ stroke: 'var(--muted-foreground)', strokeWidth: 1 }}
              content={({ active, payload }) => {
                const p = payload?.[0]?.payload as (TrendPoint & { i: number }) | undefined
                if (!active || !p) return null
                return (
                  <div className="bg-popover rounded-md border px-3 py-2 text-xs shadow-md">
                    <p className="text-muted-foreground">{formatShortDate(p.date)}</p>
                    <p className="font-medium">{subjectLabel(p.subject)}</p>
                    <p className="mt-0.5 text-sm font-semibold tabular-nums">{Math.round(p.score)}%</p>
                  </div>
                )
              }}
            />
            <Line
              type="monotone"
              dataKey="score"
              stroke="var(--chart-1)"
              strokeWidth={2}
              dot={{ r: 4, fill: 'var(--chart-1)', stroke: 'var(--card)', strokeWidth: 2 }}
              activeDot={{ r: 6, stroke: 'var(--card)', strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">Your score on each of your last {data.length} tests, oldest first.</figcaption>
      <table className="sr-only">
        <thead>
          <tr>
            <th>Date</th>
            <th>Subject</th>
            <th>Score</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.date}>
              <td>{formatShortDate(d.date)}</td>
              <td>{subjectLabel(d.subject)}</td>
              <td>{Math.round(d.score)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
