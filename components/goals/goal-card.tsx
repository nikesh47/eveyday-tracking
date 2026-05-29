'use client'

import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Goal, Milestone } from '@/types'
import ArcProgress from './arc-progress'
import MilestoneList from './milestone-list'
import Badge from '@/components/ui/badge'

const GOAL_COLORS: Record<string, string> = {
  green: '#4ade80', blue: '#60a5fa', purple: '#a78bfa',
  amber: '#f0b429', red: '#f85149',
}
const STATUS_VARIANTS = {
  on_track: 'green', at_risk: 'amber', behind: 'red', completed: 'muted',
} as const

type Props = {
  goal: Goal
  onMilestoneToggle: (goalId: string, milestoneId: string) => void
  onDelete?: (goalId: string) => void
}

export default function GoalCard({ goal, onMilestoneToggle, onDelete }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4">
      <div className="flex items-start gap-4">
        <ArcProgress value={goal.progress} color={GOAL_COLORS[goal.color] ?? '#4ade80'} size={72} />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="flex items-center gap-2 flex-wrap flex-1 min-w-0">
              <h3 className="text-[#e6edf3] text-[13px] font-medium">{goal.title}</h3>
              <Badge variant={STATUS_VARIANTS[goal.status]} className="shrink-0 capitalize">
                {goal.status.replace('_', ' ')}
              </Badge>
            </div>
            {onDelete && (
              <button
                onClick={() => setConfirmDelete(true)}
                className="text-[#484f58] hover:text-[#f85149] transition-colors shrink-0 p-0.5"
                title="Delete goal"
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
          {goal.target_description && (
            <p className="text-[#6e7681] text-[12px]">{goal.target_description}</p>
          )}
          <MilestoneList
            milestones={goal.milestones as Milestone[]}
            onToggle={id => onMilestoneToggle(goal.id, id)}
          />
        </div>
      </div>

      {confirmDelete && (
        <div className="mt-3 pt-3 border-t border-[#21262d] flex items-center gap-2">
          <span className="text-[#f85149] text-[12px] flex-1">Delete &quot;{goal.title}&quot;? This cannot be undone.</span>
          <button onClick={() => onDelete?.(goal.id)}
            className="text-[#f85149] text-[12px] border border-[#8b3030] px-2.5 py-1 rounded-[4px] hover:bg-[#2d1a1a] transition-colors">
            Delete
          </button>
          <button onClick={() => setConfirmDelete(false)}
            className="text-[#6e7681] text-[12px] border border-[#30363d] px-2.5 py-1 rounded-[4px] hover:border-[#484f58] transition-colors">
            Cancel
          </button>
        </div>
      )}
    </div>
  )
}
