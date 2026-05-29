'use client'

import { useState, useEffect } from 'react'
import { format, subDays, parseISO, getDay } from 'date-fns'
import { createClient } from '@/lib/supabase'
import { DailyCheckin, HabitScores, HABITS } from '@/types'
import StatCard from '@/components/ui/stat-card'
import ConsistencyBars from '@/components/analytics/consistency-bars'
import DayOfWeekChart from '@/components/analytics/day-of-week-chart'
import Heatmap from '@/components/analytics/heatmap'
import ScoreTrendChart from '@/components/dashboard/score-trend-chart'
import AiInsightBox from '@/components/ui/ai-insight-box'
import clsx from 'clsx'

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function AnalyticsPage() {
  const [days, setDays] = useState(30)
  const [checkins, setCheckins] = useState<DailyCheckin[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const supabase = createClient()
      const since = format(subDays(new Date(), days - 1), 'yyyy-MM-dd')
      const { data } = await supabase
        .from('daily_checkins').select('*')
        .gte('date', since)
        .order('date', { ascending: true })
      setCheckins((data ?? []) as DailyCheckin[])
      setLoading(false)
    }
    load()
  }, [days])

  // Consistency per habit (% of days with score >= 2)
  const consistency = HABITS.map(h => ({
    label: h.label,
    pct: checkins.length
      ? Math.round(checkins.filter(c => ((c.scores as HabitScores)[h.key] ?? 0) >= 2).length / checkins.length * 100)
      : 0,
  }))

  const sorted = [...consistency].sort((a, b) => b.pct - a.pct)
  const bestHabit  = sorted[0]
  const worstHabit = sorted[sorted.length - 1]
  const avgScore = checkins.length
    ? Math.round(checkins.reduce((s, c) => s + c.total_score, 0) / checkins.length * 10) / 10
    : 0

  // Previous period for trend
  const prev = checkins.slice(0, Math.floor(checkins.length / 2))
  const curr = checkins.slice(Math.floor(checkins.length / 2))
  const prevAvg = prev.length ? prev.reduce((s, c) => s + c.total_score, 0) / prev.length : 0
  const currAvg = curr.length ? curr.reduce((s, c) => s + c.total_score, 0) / curr.length : 0
  const trend = Math.round((currAvg - prevAvg) * 10) / 10

  // Day-of-week averages
  const dowMap: Record<number, number[]> = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }
  checkins.forEach(c => {
    const dow = getDay(parseISO(c.date))
    dowMap[dow].push(c.total_score)
  })
  const dowData = [1, 2, 3, 4, 5, 6, 0].map(i => ({
    day: DAY_NAMES[i],
    avg: dowMap[i].length ? Math.round(dowMap[i].reduce((s, v) => s + v, 0) / dowMap[i].length * 10) / 10 : 0,
  }))

  // Chart data
  const trendData = Array.from({ length: Math.min(days, 30) }, (_, i) => {
    const d = format(subDays(new Date(), Math.min(days, 30) - 1 - i), 'yyyy-MM-dd')
    const c = checkins.find(x => x.date === d)
    return { date: d, score: c?.total_score ?? 0 }
  })

  const heatmapData = checkins.map(c => ({ date: c.date, score: c.total_score }))

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[#e6edf3] text-lg font-medium">Analytics</h1>
          <p className="text-[#6e7681] text-[12px] mt-0.5">{checkins.length} days of data</p>
        </div>
        <div className="flex items-center gap-2">
          {[30, 60, 90].map(d => (
            <button key={d} onClick={() => setDays(d)}
              className={clsx('px-3 py-1.5 rounded-[6px] text-[12px] border transition-colors', days === d ? 'bg-[#1c2d1e] border-[#238636] text-[#4ade80]' : 'border-[#30363d] text-[#6e7681] hover:border-[#484f58]')}>
              {d} days
            </button>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <StatCard label="Avg daily score" value={`${avgScore}/30`}
          sub={trend >= 0 ? `↑ +${trend} vs prior period` : `↓ ${trend} vs prior period`}
          accent={trend >= 0 ? 'green' : 'red'} />
        <StatCard label="Best habit" value={bestHabit?.pct ? `${bestHabit.pct}%` : '—'}
          sub={bestHabit?.label ?? '—'} accent="green" />
        <StatCard label="Needs focus" value={worstHabit?.pct !== undefined ? `${worstHabit.pct}%` : '—'}
          sub={worstHabit?.label ?? '—'} accent="amber" />
      </div>

      {loading ? (
        <p className="text-[#8b949e] text-[13px]">Loading…</p>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            <div className="space-y-4">
              <ConsistencyBars data={consistency} />
              <ScoreTrendChart data={trendData} />
            </div>
            <div className="space-y-4">
              <Heatmap data={heatmapData} days={days} />
              <DayOfWeekChart data={dowData} />
            </div>
          </div>
          <AiInsightBox endpoint="/api/ai/insight" />
        </>
      )}
    </div>
  )
}
