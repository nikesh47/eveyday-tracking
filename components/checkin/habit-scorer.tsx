'use client'

import clsx from 'clsx'
import { HABITS, HabitScores } from '@/types'

type Props = {
  scores: HabitScores
  onChange: (key: string, value: number) => void
}

function scoreLabel(total: number): { label: string; color: string } {
  if (total >= 27) return { label: 'Excellent', color: 'text-[#4ade80]' }
  if (total >= 22) return { label: 'Good',      color: 'text-[#60a5fa]' }
  if (total >= 16) return { label: 'Average',   color: 'text-[#f0b429]' }
  return               { label: 'Poor',         color: 'text-[#f85149]' }
}

export default function HabitScorer({ scores, onChange }: Props) {
  const total = Object.values(scores).reduce((s, v) => s + v, 0)
  const { label, color } = scoreLabel(total)

  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4">
      <div className="mb-4">
        <h2 className="text-[#e6edf3] text-[13px] font-medium">Rate each habit</h2>
        <p className="text-[#6e7681] text-[11px] mt-0.5">0 = none · 3 = fully done</p>
      </div>

      <div className="space-y-2">
        {HABITS.map(habit => (
          <div key={habit.key} className="flex items-center justify-between gap-3">
            <span className="text-[#8b949e] text-[13px] flex-1 min-w-0 truncate">{habit.label}</span>
            <div className="flex gap-1 shrink-0">
              {[0, 1, 2, 3].map(val => {
                const active = scores[habit.key] === val
                return (
                  <button
                    key={val}
                    onClick={() => onChange(habit.key as string, val)}
                    className={clsx(
                      'w-8 h-7 rounded-[6px] text-[12px] font-medium transition-colors border',
                      active
                        ? val === 3 ? 'bg-[#1c2d1e] text-[#4ade80] border-[#238636]'
                          : val === 2 ? 'bg-[#2d2a1a] text-[#f0b429] border-[#9e6a03]'
                          : val === 1 ? 'bg-[#2d1a1a] text-[#f85149] border-[#8b3030]'
                          : 'bg-[#21262d] text-[#e6edf3] border-[#484f58]'
                        : 'bg-transparent text-[#484f58] border-[#30363d] hover:border-[#484f58] hover:text-[#8b949e]'
                    )}
                  >
                    {val}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 pt-4 border-t border-[#21262d] flex items-center justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className={clsx('text-2xl font-medium', color)}>{total}</span>
          <span className="text-[#8b949e] text-[13px]">/30</span>
          <span className={clsx('text-[12px] ml-1', color)}>{label}</span>
        </div>
        <div className="text-right">
          <div className="text-[#484f58] text-[10px]">0–15 Poor · 16–21 Avg</div>
          <div className="text-[#484f58] text-[10px]">22–26 Good · 27–30 Excellent</div>
        </div>
      </div>
    </div>
  )
}
