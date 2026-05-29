'use client'

import { BarChart, Bar, XAxis, YAxis, Cell, Tooltip, ResponsiveContainer } from 'recharts'

type DataPoint = { label: string; pct: number }
type Props = { data: DataPoint[] }

function barColor(p: number) {
  return p >= 80 ? '#4ade80' : p >= 50 ? '#f0b429' : '#f85149'
}

export default function ConsistencyBars({ data }: Props) {
  const sorted = [...data].sort((a, b) => a.pct - b.pct)
  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4">
      <h2 className="text-[#e6edf3] text-[13px] font-medium mb-4">Habit consistency</h2>
      <ResponsiveContainer width="100%" height={230}>
        <BarChart data={sorted} layout="vertical" margin={{ top: 0, right: 36, bottom: 0, left: 0 }}>
          <XAxis type="number" domain={[0, 100]} tick={{ fill: '#6e7681', fontSize: 10 }} tickLine={false} axisLine={false} unit="%" />
          <YAxis type="category" dataKey="label" tick={{ fill: '#8b949e', fontSize: 11 }} width={170} axisLine={false} tickLine={false} />
          <Tooltip cursor={{ fill: '#21262d' }} content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            return (
              <div className="bg-[#161b22] border border-[#30363d] rounded-[6px] px-2.5 py-1.5 text-[11px]">
                <p className="text-[#e6edf3]">{payload[0].payload.label}</p>
                <p className="text-[#8b949e]">{payload[0].value}% of days ≥ 2</p>
              </div>
            )
          }} />
          <Bar dataKey="pct" radius={[0, 3, 3, 0]} barSize={12}>
            {sorted.map((e, i) => <Cell key={i} fill={barColor(e.pct)} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
