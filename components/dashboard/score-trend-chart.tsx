'use client'

import { BarChart, Bar, XAxis, YAxis, Cell, ReferenceLine, Tooltip, ResponsiveContainer } from 'recharts'
import { format, parseISO } from 'date-fns'

type DataPoint = { date: string; score: number }

type Props = { data: DataPoint[] }

function barColor(score: number): string {
  const pct = (score / 30) * 100
  if (pct >= 70) return '#4ade80'
  if (pct >= 50) return '#f0b429'
  return '#f85149'
}

export default function ScoreTrendChart({ data }: Props) {
  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4">
      <h2 className="text-[#e6edf3] text-[13px] font-medium mb-4">Score trend (14 days)</h2>
      {data.length === 0 ? (
        <p className="text-[#484f58] text-[12px] text-center py-6">No check-in data yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={data} barSize={14} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
            <XAxis
              dataKey="date"
              tickFormatter={d => format(parseISO(d), 'dd')}
              tick={{ fill: '#6e7681', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 30]}
              tick={{ fill: '#6e7681', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickCount={4}
            />
            <ReferenceLine y={21} stroke="#30363d" strokeDasharray="3 3" />
            <Tooltip
              cursor={{ fill: '#21262d' }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null
                const d = payload[0].payload as DataPoint
                return (
                  <div className="bg-[#161b22] border border-[#30363d] rounded-[6px] px-2.5 py-1.5 text-[11px]">
                    <p className="text-[#8b949e]">{format(parseISO(d.date), 'MMM d')}</p>
                    <p className="text-[#e6edf3] font-medium">{d.score}/30</p>
                  </div>
                )
              }}
            />
            <Bar dataKey="score" radius={[3, 3, 0, 0]}>
              {data.map((entry, i) => (
                <Cell key={i} fill={barColor(entry.score)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
