'use client'

import { Milestone } from '@/types'
import clsx from 'clsx'
import { CheckCircle2, Circle } from 'lucide-react'

type Props = { milestones: Milestone[]; onToggle?: (id: string) => void }

export default function MilestoneList({ milestones, onToggle }: Props) {
  if (!milestones.length) return null
  return (
    <div className="space-y-1.5 mt-3">
      {milestones.map(m => (
        <button key={m.id} onClick={() => onToggle?.(m.id)}
          className="flex items-center gap-2 w-full text-left group">
          {m.done
            ? <CheckCircle2 size={13} className="text-[#4ade80] shrink-0" />
            : <Circle size={13} className="text-[#484f58] shrink-0 group-hover:text-[#6e7681]" />}
          <span className={clsx('text-[12px]', m.done ? 'text-[#6e7681] line-through' : 'text-[#8b949e]')}>
            {m.label}
          </span>
        </button>
      ))}
    </div>
  )
}
