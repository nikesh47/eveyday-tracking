'use client'

import { useState, useEffect } from 'react'
import { format, startOfMonth, endOfMonth, subMonths, addMonths } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { StudySession } from '@/types'
import clsx from 'clsx'

type Metrics = {
  deep_work_hours: string
  study_hours: string
  ai_milestones: string
  github_contributions: string
  applications_sent: string
  new_skills: string
  gym_sessions: string
  german_hours: string
  books_read: string
}

const METRIC_DEFS = [
  { key: 'deep_work_hours', label: 'Deep work hours', unit: 'h', target: [80, 120], auto: true },
  { key: 'study_hours', label: 'Total study hours', unit: 'h', target: [60, 100], auto: true },
  { key: 'ai_milestones', label: 'AI projects / milestones', unit: '', target: [2, 4], auto: false },
  { key: 'github_contributions', label: 'GitHub contributions', unit: '', target: [20, 40], auto: false },
  { key: 'applications_sent', label: 'Applications / networking', unit: '', target: [40, 80], auto: false },
  { key: 'new_skills', label: 'New skills learned', unit: '', target: [2, 4], auto: false },
  { key: 'gym_sessions', label: 'Gym sessions', unit: '', target: [16, 22], auto: false },
  { key: 'german_hours', label: 'German hours', unit: 'h', target: [16, 20], auto: true },
  { key: 'books_read', label: 'Books / papers read', unit: '', target: [2, 4], auto: false },
] as const

function metricColor(value: string, target: readonly [number, number]) {
  const v = parseFloat(value)
  if (!v) return 'bg-[#30363d]'
  if (v >= target[0]) return 'bg-[#4ade80]'
  if (v >= target[0] * 0.7) return 'bg-[#f0b429]'
  return 'bg-[#f85149]'
}

function calcGrowthScore(metrics: Metrics): number {
  let score = 0
  for (const m of METRIC_DEFS) {
    const v = parseFloat(metrics[m.key as keyof Metrics])
    if (!v) continue
    const pts = Math.round(100 / METRIC_DEFS.length)
    if (v >= m.target[0]) score += pts
    else if (v >= m.target[0] * 0.7) score += Math.round(pts * 0.6)
    else score += Math.round(pts * 0.2)
  }
  return Math.min(score, 100)
}

const BLANK: Metrics = {
  deep_work_hours: '', study_hours: '', ai_milestones: '',
  github_contributions: '', applications_sent: '', new_skills: '',
  gym_sessions: '', german_hours: '', books_read: '',
}

const QUESTIONS = [
  { key: 'achievements', label: 'Top 5 achievements this month' },
  { key: 'improved_most', label: 'Which area improved most?' },
  { key: 'needs_improvement', label: 'Which area needs most improvement?' },
  { key: 'helping_patterns', label: 'What patterns are helping you grow?' },
  { key: 'holding_back', label: 'What patterns are holding you back?' },
  { key: 'next_month_goal', label: 'Your #1 goal for next month' },
] as const

type Answers = Record<typeof QUESTIONS[number]['key'], string>

export default function MonthlyReviewPage() {
  const [monthRef, setMonthRef] = useState(new Date())
  const monthStart = startOfMonth(monthRef)
  const monthEnd = endOfMonth(monthRef)
  const monthStartStr = format(monthStart, 'yyyy-MM-dd')

  const [metrics, setMetrics] = useState<Metrics>(BLANK)
  const [answers, setAnswers] = useState<Answers>({
    achievements: '', improved_most: '', needs_improvement: '',
    helping_patterns: '', holding_back: '', next_month_goal: '',
  })
  const [onTrack, setOnTrack] = useState<'yes' | 'on_track' | 'not_really'>('on_track')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      setLoading(true)
      const ms = format(monthStart, 'yyyy-MM-dd')
      const me = format(monthEnd, 'yyyy-MM-dd')

      const [reviewRes, { data: sessions }] = await Promise.all([
        fetch(`/api/monthly-review?month_start=${ms}`).then(r => r.json()),
        supabase.from('study_sessions').select('subject,duration_seconds,date')
          .gte('date', ms).lte('date', me),
      ])

      const sess = (sessions as StudySession[]) ?? []
      const totalSecs = sess.reduce((s, x) => s + (x.duration_seconds ?? 0), 0)
      const deepSecs = sess.filter(x => x.subject === 'deep_work').reduce((s, x) => s + (x.duration_seconds ?? 0), 0)
      const germanSecs = sess.filter(x => x.subject === 'german').reduce((s, x) => s + (x.duration_seconds ?? 0), 0)
      const toHours = (s: number) => (s / 3600).toFixed(1)

      const autoMetrics: Partial<Metrics> = {
        study_hours: toHours(totalSecs),
        deep_work_hours: toHours(deepSecs),
        german_hours: toHours(germanSecs),
      }

      if (reviewRes.review) {
        const r = reviewRes.review
        const snap = (r.stats_snapshot ?? {}) as Record<string, string>
        setMetrics({
          deep_work_hours: snap.deep_work_hours ?? autoMetrics.deep_work_hours ?? '',
          study_hours: snap.study_hours ?? autoMetrics.study_hours ?? '',
          ai_milestones: snap.ai_milestones ?? '',
          github_contributions: snap.github_contributions ?? '',
          applications_sent: snap.applications_sent ?? '',
          new_skills: snap.new_skills ?? '',
          gym_sessions: snap.gym_sessions ?? '',
          german_hours: snap.german_hours ?? autoMetrics.german_hours ?? '',
          books_read: snap.books_read ?? '',
        })
        setAnswers({
          achievements: snap.achievements ?? '',
          improved_most: snap.improved_most ?? '',
          needs_improvement: snap.needs_improvement ?? '',
          helping_patterns: snap.helping_patterns ?? '',
          holding_back: snap.holding_back ?? '',
          next_month_goal: snap.next_month_goal ?? '',
        })
      } else {
        setMetrics({ ...BLANK, ...autoMetrics })
        setAnswers({ achievements: '', improved_most: '', needs_improvement: '', helping_patterns: '', holding_back: '', next_month_goal: '' })
      }
      setLoading(false)
    }
    load()
  }, [monthStartStr]) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSave() {
    setSaving(true)
    const snap = { ...metrics, ...answers, on_track: onTrack }
    const body = {
      month_start: format(monthStart, 'yyyy-MM-dd'),
      month_label: format(monthStart, 'MMMM yyyy'),
      growth_score: calcGrowthScore(metrics),
      total_study_hours: parseFloat(metrics.study_hours) || null,
      stats_snapshot: snap,
    }
    await fetch('/api/monthly-review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    setSaving(false)
    setToast('Saved!')
    setTimeout(() => setToast(''), 2000)
  }

  const growthScore = calcGrowthScore(metrics)

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => setMonthRef(subMonths(monthRef, 1))}
            className="w-7 h-7 rounded-[6px] border border-[#30363d] flex items-center justify-center text-[#8b949e] hover:text-[#e6edf3] transition-colors">
            <ChevronLeft size={14} />
          </button>
          <div>
            <h1 className="text-[#e6edf3] text-[14px] font-medium">Monthly review</h1>
            <p className="text-[#6e7681] text-[11px]">{format(monthStart, 'MMMM yyyy')}</p>
          </div>
          <button onClick={() => setMonthRef(addMonths(monthRef, 1))}
            className="w-7 h-7 rounded-[6px] border border-[#30363d] flex items-center justify-center text-[#8b949e] hover:text-[#e6edf3] transition-colors">
            <ChevronRight size={14} />
          </button>
        </div>
        <div className="flex items-center gap-2">
          {toast && <span className="text-[#4ade80] text-[12px]">{toast}</span>}
          <button onClick={handleSave} disabled={saving}
            className="bg-[#238636] hover:bg-[#2ea043] disabled:opacity-50 text-[#e6edf3] text-[13px] font-medium px-4 py-2 rounded-[6px] transition-colors">
            {saving ? 'Saving...' : 'Save review'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-[#484f58] text-[13px]">Loading...</div>
      ) : (
        <div className="grid grid-cols-2 gap-5">
          {/* Left — Metrics */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4 space-y-3">
            <h2 className="text-[#e6edf3] text-[13px] font-medium">Monthly metrics</h2>

            {METRIC_DEFS.map(m => {
              const v = metrics[m.key as keyof Metrics]
              const dotColor = metricColor(v, m.target)
              return (
                <div key={m.key} className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-[#8b949e] text-[12px] truncate">{m.label}</p>
                    <p className="text-[#484f58] text-[10px]">target {m.target[0]}–{m.target[1]}{m.unit}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number" min="0" step="0.5"
                      value={v}
                      onChange={e => setMetrics(prev => ({ ...prev, [m.key]: e.target.value }))}
                      className="w-16 bg-[#0d1117] border border-[#30363d] rounded-[4px] px-2 py-1 text-[#e6edf3] text-[12px] text-right outline-none focus:border-[#4ade80] transition-colors"
                    />
                    {m.unit && <span className="text-[#484f58] text-[11px] w-3">{m.unit}</span>}
                    <div className={clsx('w-1.5 h-1.5 rounded-full', dotColor)} />
                  </div>
                </div>
              )
            })}

            <div className="border-t border-[#21262d] pt-3 flex items-center justify-between">
              <span className="text-[#6e7681] text-[12px]">Monthly Growth Score</span>
              <span className={clsx('text-[14px] font-medium',
                growthScore >= 75 ? 'text-[#4ade80]' : growthScore >= 50 ? 'text-[#f0b429]' : 'text-[#f85149]',
              )}>
                {growthScore}<span className="text-[#484f58] text-[11px] font-normal">/100</span>
              </span>
            </div>
          </div>

          {/* Right — Reflections */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4 space-y-3">
            <h2 className="text-[#e6edf3] text-[13px] font-medium">Monthly reflections</h2>

            {QUESTIONS.map(({ key, label }) => (
              <div key={key}>
                <p className="text-[#6e7681] text-[11px] mb-1">{label}</p>
                <textarea
                  value={answers[key]}
                  onChange={e => setAnswers(prev => ({ ...prev, [key]: e.target.value }))}
                  rows={2}
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[12px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58] resize-none leading-relaxed"
                />
              </div>
            ))}

            <div>
              <p className="text-[#6e7681] text-[11px] mb-1.5">Am I becoming who I want to be in 1 year?</p>
              <div className="flex gap-2">
                {(['yes', 'on_track', 'not_really'] as const).map(v => (
                  <button key={v} onClick={() => setOnTrack(v)}
                    className={clsx('px-3 py-1 rounded-[6px] text-[12px] border transition-colors',
                      onTrack === v ? 'bg-[#1c2d1e] border-[#238636] text-[#4ade80]' : 'border-[#30363d] text-[#6e7681] hover:border-[#484f58]')}>
                    {v === 'yes' ? 'Yes' : v === 'on_track' ? 'On track' : 'Not really'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
