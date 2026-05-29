'use client'

import { useState, useEffect, useRef } from 'react'
import { format, startOfWeek, endOfWeek, addWeeks, subWeeks } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { StudySession } from '@/types'
import clsx from 'clsx'

type Metrics = {
  deep_work_hours: string
  study_hours: string
  ai_coding_hours: string
  applications_sent: string
  gym_sessions: string
  cooked_meals: string
  german_hours: string
  social_hours: string
  sleep_nights: string
}

const METRIC_DEFS = [
  { key: 'deep_work_hours', label: 'Deep work hours', unit: 'h', target: [20, 30], auto: true },
  { key: 'study_hours', label: 'Study / university hours', unit: 'h', target: [15, 25], auto: true },
  { key: 'ai_coding_hours', label: 'AI project / coding hours', unit: 'h', target: [8, 15], auto: true },
  { key: 'applications_sent', label: 'Applications sent', unit: '', target: [10, 20], auto: false },
  { key: 'gym_sessions', label: 'Gym sessions', unit: '', target: [4, 5], auto: false },
  { key: 'cooked_meals', label: 'Cooked meals', unit: '', target: [5, 7], auto: false },
  { key: 'german_hours', label: 'German hours', unit: 'h', target: [4, 5], auto: true },
  { key: 'social_hours', label: 'Social / personal hours', unit: 'h', target: [5, 8], auto: false },
  { key: 'sleep_nights', label: 'Sleep nights ≤11PM', unit: '', target: [5, 7], auto: false },
] as const

function metricColor(value: string, target: readonly [number, number]) {
  const v = parseFloat(value)
  if (!v) return 'text-[#484f58]'
  if (v >= target[0]) return 'text-[#4ade80]'
  if (v >= target[0] * 0.7) return 'text-[#f0b429]'
  return 'text-[#f85149]'
}

function calcFocusScore(metrics: Metrics): number {
  let score = 0
  for (const m of METRIC_DEFS) {
    const v = parseFloat(metrics[m.key])
    if (!v) continue
    if (v >= m.target[0]) score += 5
    else if (v >= m.target[0] * 0.7) score += 3
    else score += 1
  }
  return score
}

const BLANK: Metrics = {
  deep_work_hours: '', study_hours: '', ai_coding_hours: '',
  applications_sent: '', gym_sessions: '', cooked_meals: '',
  german_hours: '', social_hours: '', sleep_nights: '',
}

export default function WeeklyReviewPage() {
  const [weekRef, setWeekRef] = useState(new Date())
  const weekStart = startOfWeek(weekRef, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(weekRef, { weekStartsOn: 1 })
  const weekStartStr = format(weekStart, 'yyyy-MM-dd')

  const [metrics, setMetrics] = useState<Metrics>(BLANK)
  const [winText, setWinText] = useState('')
  const [timeText, setTimeText] = useState('')
  const [blockText, setBlockText] = useState('')
  const [diffText, setDiffText] = useState('')
  const [goalsProgress, setGoalsProgress] = useState<'yes' | 'somewhat' | 'no'>('somewhat')
  const [focusText, setFocusText] = useState('')
  const [aiSummary, setAiSummary] = useState('')
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')
  const [loading, setLoading] = useState(true)
  const streamRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      setLoading(true)
      const ws = format(weekStart, 'yyyy-MM-dd')
      const we = format(weekEnd, 'yyyy-MM-dd')

      const [{ data: review }, { data: sessions }] = await Promise.all([
        fetch(`/api/weekly-review?week_start=${ws}`).then(r => r.json()),
        supabase.from('study_sessions').select('subject,duration_seconds,date')
          .gte('date', ws).lte('date', we),
      ])

      const sess = (sessions as StudySession[]) ?? []
      const toHours = (secs: number) => (secs / 3600).toFixed(1)

      const autoMetrics: Partial<Metrics> = {}
      const totalSecs = sess.reduce((s, x) => s + (x.duration_seconds ?? 0), 0)
      const deepWorkSecs = sess.filter(x => x.subject === 'deep_work').reduce((s, x) => s + (x.duration_seconds ?? 0), 0)
      const aiSecs = sess.filter(x => x.subject === 'ai_coding').reduce((s, x) => s + (x.duration_seconds ?? 0), 0)
      const germanSecs = sess.filter(x => x.subject === 'german').reduce((s, x) => s + (x.duration_seconds ?? 0), 0)
      autoMetrics.study_hours = toHours(totalSecs)
      autoMetrics.deep_work_hours = toHours(deepWorkSecs)
      autoMetrics.ai_coding_hours = toHours(aiSecs)
      autoMetrics.german_hours = toHours(germanSecs)

      if (review) {
        setMetrics({
          deep_work_hours: review.deep_work_hours?.toString() ?? autoMetrics.deep_work_hours ?? '',
          study_hours: review.study_hours?.toString() ?? autoMetrics.study_hours ?? '',
          ai_coding_hours: review.ai_coding_hours?.toString() ?? autoMetrics.ai_coding_hours ?? '',
          applications_sent: review.applications_sent?.toString() ?? '',
          gym_sessions: review.gym_sessions?.toString() ?? '',
          cooked_meals: review.cooked_meals?.toString() ?? '',
          german_hours: review.german_hours?.toString() ?? autoMetrics.german_hours ?? '',
          social_hours: review.social_hours?.toString() ?? '',
          sleep_nights: review.sleep_nights?.toString() ?? '',
        })
        setWinText(review.reflection_wins ?? '')
        setTimeText(review.reflection_blockers ?? '')
        setBlockText(review.reflection_blockers ?? '')
        setDiffText(review.reflection_differently ?? '')
        setFocusText(review.reflection_next_week ?? '')
        setAiSummary(review.ai_summary ?? '')
      } else {
        setMetrics({ ...BLANK, ...autoMetrics })
        setWinText(''); setTimeText(''); setBlockText(''); setDiffText(''); setFocusText('')
        setAiSummary('')
      }
      setLoading(false)
    }
    load()
  }, [weekStartStr]) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleGenerate() {
    if (streamRef.current) streamRef.current.cancel()
    setGenerating(true)
    setAiSummary('')
    const weeklyData = {
      week: `${format(weekStart, 'MMM d')} – ${format(weekEnd, 'MMM d, yyyy')}`,
      metrics: Object.fromEntries(METRIC_DEFS.map(m => [m.label, metrics[m.key] || '0'])),
      reflections: { wins: winText, blockers: blockText, differently: diffText, next_week: focusText, goals_progress: goalsProgress },
    }
    const res = await fetch('/api/ai/weekly-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ weeklyData }),
    })
    const reader = res.body?.getReader()
    if (!reader) { setGenerating(false); return }
    streamRef.current = reader
    const dec = new TextDecoder()
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      setAiSummary(prev => prev + dec.decode(value))
    }
    setGenerating(false)
  }

  async function handleSave() {
    setSaving(true)
    const body = {
      week_start: format(weekStart, 'yyyy-MM-dd'),
      week_end: format(weekEnd, 'yyyy-MM-dd'),
      deep_work_hours: parseFloat(metrics.deep_work_hours) || null,
      study_hours: parseFloat(metrics.study_hours) || null,
      ai_coding_hours: parseFloat(metrics.ai_coding_hours) || null,
      applications_sent: parseInt(metrics.applications_sent) || null,
      gym_sessions: parseInt(metrics.gym_sessions) || null,
      cooked_meals: parseInt(metrics.cooked_meals) || null,
      german_hours: parseFloat(metrics.german_hours) || null,
      social_hours: parseFloat(metrics.social_hours) || null,
      sleep_nights: parseInt(metrics.sleep_nights) || null,
      focus_score: calcFocusScore(metrics),
      reflection_wins: winText,
      reflection_blockers: blockText,
      reflection_differently: diffText,
      reflection_next_week: focusText,
      ai_summary: aiSummary || null,
    }
    await fetch('/api/weekly-review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    setSaving(false)
    setToast('Saved!')
    setTimeout(() => setToast(''), 2000)
  }

  const focusScore = calcFocusScore(metrics)

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => setWeekRef(subWeeks(weekRef, 1))}
            className="w-7 h-7 rounded-[6px] border border-[#30363d] flex items-center justify-center text-[#8b949e] hover:text-[#e6edf3] transition-colors">
            <ChevronLeft size={14} />
          </button>
          <div>
            <h1 className="text-[#e6edf3] text-[14px] font-medium">Weekly review</h1>
            <p className="text-[#6e7681] text-[11px]">{format(weekStart, 'MMM d')} – {format(weekEnd, 'MMM d, yyyy')}</p>
          </div>
          <button onClick={() => setWeekRef(addWeeks(weekRef, 1))}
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
            <h2 className="text-[#e6edf3] text-[13px] font-medium">Weekly metrics</h2>

            {METRIC_DEFS.map(m => {
              const v = metrics[m.key]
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
                    <div className={clsx('w-1.5 h-1.5 rounded-full', {
                      'bg-[#4ade80]': metricColor(v, m.target) === 'text-[#4ade80]',
                      'bg-[#f0b429]': metricColor(v, m.target) === 'text-[#f0b429]',
                      'bg-[#f85149]': metricColor(v, m.target) === 'text-[#f85149]',
                      'bg-[#484f58]': metricColor(v, m.target) === 'text-[#484f58]',
                    })} />
                  </div>
                </div>
              )
            })}

            <div className="border-t border-[#21262d] pt-3 flex items-center justify-between">
              <span className="text-[#6e7681] text-[12px]">Weekly Focus Score</span>
              <span className={clsx('text-[14px] font-medium',
                focusScore >= 36 ? 'text-[#4ade80]' : focusScore >= 27 ? 'text-[#f0b429]' : 'text-[#f85149]',
              )}>
                {focusScore}<span className="text-[#484f58] text-[11px] font-normal">/45</span>
              </span>
            </div>
          </div>

          {/* Right — Reflections */}
          <div className="space-y-4">
            <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4 space-y-3">
              <h2 className="text-[#e6edf3] text-[13px] font-medium">Reflections</h2>

              {[
                { label: '3 biggest wins this week', value: winText, set: setWinText },
                { label: 'Tasks that took more time than expected', value: timeText, set: setTimeText },
                { label: "What's blocking your progress", value: blockText, set: setBlockText },
                { label: "What you'll do differently next week", value: diffText, set: setDiffText },
              ].map(({ label, value, set }) => (
                <div key={label}>
                  <p className="text-[#6e7681] text-[11px] mb-1">{label}</p>
                  <textarea
                    value={value} onChange={e => set(e.target.value)} rows={2}
                    className="w-full bg-[#0d1117] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[12px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58] resize-none leading-relaxed"
                  />
                </div>
              ))}

              <div>
                <p className="text-[#6e7681] text-[11px] mb-1.5">Am I moving towards my goals?</p>
                <div className="flex gap-2">
                  {(['yes', 'somewhat', 'no'] as const).map(v => (
                    <button key={v} onClick={() => setGoalsProgress(v)}
                      className={clsx('px-3 py-1 rounded-[6px] text-[12px] border capitalize transition-colors',
                        goalsProgress === v ? 'bg-[#1c2d1e] border-[#238636] text-[#4ade80]' : 'border-[#30363d] text-[#6e7681] hover:border-[#484f58]')}>
                      {v === 'yes' ? 'Yes' : v === 'somewhat' ? 'Somewhat' : 'Not really'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[#6e7681] text-[11px] mb-1">Main focus for next week</p>
                <textarea
                  value={focusText} onChange={e => setFocusText(e.target.value)} rows={2}
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[12px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58] resize-none leading-relaxed"
                />
              </div>
            </div>

            {/* AI Summary */}
            <div className="bg-[#1c1a33] border border-[#6d5fad] rounded-[8px] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[#a78bfa] text-[13px] font-medium">AI week summary</h2>
                <button onClick={handleGenerate} disabled={generating}
                  className="bg-[#6d5fad] hover:bg-[#7c6fbd] disabled:opacity-50 text-[#e6edf3] text-[12px] px-3 py-1.5 rounded-[6px] transition-colors">
                  {generating ? 'Generating...' : 'Generate'}
                </button>
              </div>
              {aiSummary ? (
                <p className="text-[#c4b5fd] text-[12px] leading-relaxed">{aiSummary}</p>
              ) : (
                <p className="text-[#6d5fad] text-[12px]">
                  {generating ? 'Analyzing your week...' : 'Fill in metrics and reflections, then generate your AI summary.'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
