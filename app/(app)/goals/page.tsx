'use client'

import { useState, useEffect } from 'react'
import { differenceInDays } from 'date-fns'
import { Plus, CheckSquare } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { Goal, Milestone, WeeklyTask } from '@/types'
import GoalCard from '@/components/goals/goal-card'
import AiInsightBox from '@/components/ui/ai-insight-box'

const COLOR_OPTIONS = ['green', 'blue', 'purple', 'amber', 'red']
const COLOR_HEX: Record<string, string> = {
  green: '#4ade80', blue: '#60a5fa', purple: '#a78bfa', amber: '#f0b429', red: '#f85149',
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newTarget, setNewTarget] = useState('')
  const [newColor, setNewColor] = useState('green')
  const [startDate, setStartDate] = useState<string | null>(null)

  useEffect(() => { load() }, [])

  async function load() {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return
    const [goalsRes, profileRes] = await Promise.all([
      supabase.from('goals').select('*').eq('user_id', session.user.id).order('created_at'),
      supabase.from('profiles').select('start_date').eq('id', session.user.id).single(),
    ])
    setGoals((goalsRes.data ?? []) as Goal[])
    setStartDate(profileRes.data?.start_date ?? null)
    setLoading(false)
  }

  async function createGoal() {
    if (!newTitle.trim()) return
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return
    const { data } = await supabase.from('goals').insert({
      user_id: session.user.id, title: newTitle.trim(),
      target_description: newTarget.trim() || null,
      color: newColor, progress: 0, status: 'on_track',
      milestones: [], weekly_tasks: [],
    }).select().single()
    if (data) setGoals(p => [...p, data as Goal])
    setNewTitle(''); setNewTarget(''); setShowForm(false)
  }

  async function toggleMilestone(goalId: string, milestoneId: string) {
    const goal = goals.find(g => g.id === goalId)
    if (!goal) return
    const milestones = (goal.milestones as Milestone[]).map(m =>
      m.id === milestoneId ? { ...m, done: !m.done } : m
    )
    const supabase = createClient()
    await supabase.from('goals').update({ milestones }).eq('id', goalId)
    setGoals(prev => prev.map(g => g.id === goalId ? { ...g, milestones } : g))
  }

  async function deleteGoal(goalId: string) {
    await fetch('/api/goals', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: goalId }),
    })
    setGoals(prev => prev.filter(g => g.id !== goalId))
  }

  async function toggleTask(goalId: string, taskId: string) {
    const goal = goals.find(g => g.id === goalId)
    if (!goal) return
    const weekly_tasks = (goal.weekly_tasks as WeeklyTask[]).map(t =>
      t.id === taskId ? { ...t, done: !t.done } : t
    )
    const supabase = createClient()
    await supabase.from('goals').update({ weekly_tasks }).eq('id', goalId)
    setGoals(prev => prev.map(g => g.id === goalId ? { ...g, weekly_tasks } : g))
  }

  const dayNumber = startDate ? differenceInDays(new Date(), new Date(startDate)) + 1 : 1
  const monthNumber = Math.ceil(dayNumber / 30)
  const progress180 = Math.min(100, Math.round((dayNumber / 180) * 100))

  const allTasks = goals.flatMap(g =>
    (g.weekly_tasks as WeeklyTask[]).map(t => ({ ...t, goalId: g.id, goalColor: COLOR_HEX[g.color] ?? '#4ade80', goalTitle: g.title }))
  )

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-[#e6edf3] text-lg font-medium">6-month mission</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="bg-[#1a2633] border border-[#2563ab] text-[#60a5fa] text-[11px] px-2 py-0.5 rounded-[6px]">Month {monthNumber} of 6</span>
            <span className="text-[#6e7681] text-[12px]">Day {dayNumber}</span>
          </div>
        </div>
        <button onClick={() => setShowForm(s => !s)}
          className="flex items-center gap-1.5 bg-[#238636] hover:bg-[#2ea043] text-[#e6edf3] text-[13px] font-medium px-3 py-2 rounded-[6px] transition-colors">
          <Plus size={14} /> Add goal
        </button>
      </div>

      {/* 6-month progress bar */}
      <div className="mb-6">
        <div className="flex justify-between text-[#484f58] text-[10px] mb-1">
          {['M1', 'M2', 'M3', 'M4', 'M5', 'M6'].map(m => <span key={m}>{m}</span>)}
        </div>
        <div className="w-full bg-[#21262d] rounded-full h-2">
          <div className="h-full bg-[#4ade80] rounded-full transition-all" style={{ width: `${progress180}%` }} />
        </div>
        <p className="text-[#6e7681] text-[11px] mt-1">{progress180}% of 6 months elapsed</p>
      </div>

      {/* Add goal form */}
      {showForm && (
        <div className="bg-[#161b22] border border-[#238636] rounded-[8px] p-4 mb-4 space-y-3">
          <h2 className="text-[#e6edf3] text-[13px] font-medium">New goal</h2>
          <input value={newTitle} onChange={e => setNewTitle(e.target.value)}
            placeholder="Goal title"
            className="w-full bg-[#0d1117] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[13px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58]" />
          <input value={newTarget} onChange={e => setNewTarget(e.target.value)}
            placeholder="Target description (optional)"
            className="w-full bg-[#0d1117] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[13px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58]" />
          <div className="flex gap-2">
            {COLOR_OPTIONS.map(c => (
              <button key={c} onClick={() => setNewColor(c)}
                className="w-6 h-6 rounded-full border-2 transition-colors"
                style={{ backgroundColor: COLOR_HEX[c], borderColor: newColor === c ? '#e6edf3' : 'transparent' }} />
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={createGoal} className="bg-[#238636] hover:bg-[#2ea043] text-[#e6edf3] text-[12px] px-4 py-1.5 rounded-[6px] transition-colors">Create</button>
            <button onClick={() => setShowForm(false)} className="text-[#8b949e] text-[12px] px-4 py-1.5 rounded-[6px] border border-[#30363d] hover:border-[#484f58] transition-colors">Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-[#8b949e] text-[13px]">Loading…</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left: goals */}
          <div className="space-y-3">
            {goals.length === 0 ? (
              <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-6 text-center">
                <p className="text-[#6e7681] text-[13px]">No goals yet. Add your first 6-month goal.</p>
              </div>
            ) : (
              goals.map(g => <GoalCard key={g.id} goal={g} onMilestoneToggle={toggleMilestone} onDelete={deleteGoal} />)
            )}
          </div>

          {/* Right: weekly tasks + AI insight */}
          <div className="space-y-4">
            <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4">
              <h2 className="text-[#e6edf3] text-[13px] font-medium mb-3">This week&apos;s tasks</h2>
              {allTasks.length === 0 ? (
                <p className="text-[#484f58] text-[12px]">No weekly tasks set across your goals</p>
              ) : (
                <div className="space-y-2">
                  {allTasks.map(t => (
                    <button key={t.id} onClick={() => toggleTask(t.goalId, t.id)}
                      className="flex items-center gap-2.5 w-full text-left group">
                      <CheckSquare size={13} className={t.done ? 'text-[#4ade80]' : 'text-[#484f58] group-hover:text-[#6e7681]'} />
                      <span className={`text-[12px] flex-1 ${t.done ? 'text-[#6e7681] line-through' : 'text-[#8b949e]'}`}>{t.label}</span>
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: t.goalColor }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <AiInsightBox endpoint="/api/ai/goal-insight" body={{ goals }} />
          </div>
        </div>
      )}
    </div>
  )
}
