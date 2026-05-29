'use client'

import { BarChart, Bar, XAxis, YAxis, Cell, Tooltip, ResponsiveContainer } from 'recharts'

type DataPoint = { day: string; avg: number }
type Props = { data: DataPoint[] }

export default function DayOfWeekChart({ data }: Props) {
  const filled = data.filter(d => d.avg > 0)
  const maxVal = filled.length ? Math.max(...filled.map(d => d.avg)) : 0
  const minVal = filled.length ? Math.min(...filled.map(d => d.avg)) : 0

  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4">
      <h2 className="text-[#e6edf3] text-[13px] font-medium mb-4">Best day of week</h2>
      <ResponsiveContainer width="100%" height={140}>
        <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
          <XAxis dataKey="day" tick={{ fill: '#6e7681', fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 30]} tick={{ fill: '#6e7681', fontSize: 10 }} axisLine={false} tickLine={false} tickCount={4} />
          <Tooltip cursor={{ fill: '#21262d' }} content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            return (
              <div className="bg-[#161b22] border border-[#30363d] rounded-[6px] px-2.5 py-1.5 text-[11px]">
                <p className="text-[#e6edf3]">{payload[0].payload.day}</p>
                <p className="text-[#8b949e]">Avg {Number(payload[0].value).toFixed(1)}/30</p>
              </div>
            )
          }} />
          <Bar dataKey="avg" radius={[3, 3, 0, 0]} barSize={28}>
            {data.map((e, i) => (
              <Cell key={i}
                fill={e.avg === maxVal && maxVal > 0 ? '#4ade80' : e.avg === minVal && minVal < maxVal ? '#f0b429' : '#30363d'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
