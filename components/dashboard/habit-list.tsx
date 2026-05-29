import { HABITS, HabitScores } from '@/types'
import clsx from 'clsx'

type Props = { scores: HabitScores | null }

function scoreVariant(s: number): { bg: string; text: string; label: string } {
  if (s === 3) return { bg: 'bg-[#1c2d1e]', text: 'text-[#4ade80]', label: '3' }
  if (s === 2) return { bg: 'bg-[#2d2a1a]', text: 'text-[#f0b429]', label: '2' }
  if (s === 1) return { bg: 'bg-[#2d1a1a]', text: 'text-[#f85149]', label: '1' }
  return             { bg: 'bg-[#21262d]', text: 'text-[#6e7681]', label: '0' }
}

export default function HabitList({ scores }: Props) {
  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4">
      <h2 className="text-[#e6edf3] text-[13px] font-medium mb-3">Today&apos;s habits</h2>
      <div className="space-y-2">
        {HABITS.map(habit => {
          const score = scores?.[habit.key] ?? null
          const variant = score !== null ? scoreVariant(score) : null
          return (
            <div key={habit.key} className="flex items-center justify-between">
              <span className="text-[#8b949e] text-[13px] flex-1 min-w-0 truncate pr-3">
                {habit.label}
              </span>
              {variant ? (
                <span className={clsx('w-7 h-6 flex items-center justify-center rounded-[4px] text-[11px] font-medium shrink-0', variant.bg, variant.text)}>
                  {variant.label}
                </span>
              ) : (
                <span className="w-7 h-6 flex items-center justify-center rounded-[4px] text-[11px] text-[#484f58] bg-[#21262d] shrink-0">
                  —
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
