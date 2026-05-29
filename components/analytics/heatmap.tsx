'use client'

import { format, eachDayOfInterval, subDays } from 'date-fns'

type Props = { data: { date: string; score: number }[]; days: number }

function scoreColor(score: number): string {
  if (score === 0) return '#21262d'
  const p = score / 30
  if (p >= 0.8) return '#39d353'
  if (p >= 0.6) return '#26a641'
  if (p >= 0.4) return '#006d32'
  return '#0e4429'
}

export default function Heatmap({ data, days }: Props) {
  const map = new Map(data.map(d => [d.date, d.score]))
  const allDays = eachDayOfInterval({ start: subDays(new Date(), days - 1), end: new Date() })

  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4">
      <h2 className="text-[#e6edf3] text-[13px] font-medium mb-4">Score heatmap</h2>
      <div className="flex flex-wrap gap-0.5">
        {allDays.map(day => {
          const d = format(day, 'yyyy-MM-dd')
          return (
            <div
              key={d}
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: scoreColor(map.get(d) ?? 0) }}
              title={`${d}: ${map.get(d) ?? 0}/30`}
            />
          )
        })}
      </div>
      <div className="flex items-center gap-1 mt-3">
        <span className="text-[#6e7681] text-[10px]">Less</span>
        {['#21262d', '#0e4429', '#006d32', '#26a641', '#39d353'].map(c => (
          <div key={c} className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: c }} />
        ))}
        <span className="text-[#6e7681] text-[10px]">More</span>
      </div>
    </div>
  )
}
