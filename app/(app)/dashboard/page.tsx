import { redirect } from 'next/navigation'
import Link from 'next/link'
import { format, startOfWeek, endOfWeek, startOfMonth, subDays, parseISO } from 'date-fns'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { DailyCheckin, HabitScores, StudySession } from '@/types'
import ScoreStats from '@/components/dashboard/score-stats'
import HabitList from '@/components/dashboard/habit-list'
import ScoreTrendChart from '@/components/dashboard/score-trend-chart'
import WeeklyTargets from '@/components/dashboard/weekly-targets'
import AiInsightBox from '@/components/ui/ai-insight-box'
import DailyQuote from '@/components/dashboard/daily-quote'

export const dynamic = 'force-dynamic'

function calcStreak(checkins: DailyCheckin[]): number {
  if (!checkins.length) return 0
  const sorted = [...checkins].sort((a, b) => b.date.localeCompare(a.date))
  const today = format(new Date(), 'yyyy-MM-dd')
  let streak = 0
  let cursor = today
  for (const c of sorted) {
    if (c.date === cursor) {
      streak++
      cursor = format(subDays(parseISO(cursor), 1), 'yyyy-MM-dd')
    } else {
      break
    }
  }
  return streak
}

function sumSessionHours(sessions: StudySession[], subject: string): number {
  return sessions
    .filter(s => s.subject === subject)
    .reduce((sum, s) => sum + (s.duration_seconds ?? 0) / 3600, 0)
}

export default async function DashboardPage() {
  const supabase = createServerSupabaseClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) redirect('/login')

  const now = new Date()
  const today = format(now, 'yyyy-MM-dd')
  const weekStart = format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd')
  const weekEnd   = format(endOfWeek(now,   { weekStartsOn: 1 }), 'yyyy-MM-dd')
  const monthStart = format(startOfMonth(now), 'yyyy-MM-dd')

  const hour = now.getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const [checkinsRes, sessionsRes, profileRes] = await Promise.all([
    supabase
      .from('daily_checkins')
      .select('*')
      .eq('user_id', session.user.id)
      .gte('date', format(subDays(now, 29), 'yyyy-MM-dd'))
      .order('date', { ascending: false }),
    supabase
      .from('study_sessions')
      .select('*')
      .eq('user_id', session.user.id)
      .gte('date', weekStart)
      .lte('date', weekEnd),
    supabase
      .from('profiles')
      .select('name')
      .eq('id', session.user.id)
      .single(),
  ])

  const checkins: DailyCheckin[] = checkinsRes.data ?? []
  const sessions: StudySession[] = sessionsRes.data ?? []
  const name = profileRes.data?.name ?? 'there'

  const todayCheckin = checkins.find(c => c.date === today) ?? null
  const weekCheckins = checkins.filter(c => c.date >= weekStart && c.date <= weekEnd)
  const monthCheckins = checkins.filter(c => c.date >= monthStart)
  const streak = calcStreak(checkins)

  // Stats
  const todayScore = todayCheckin?.total_score ?? null
  const weekScore = Math.round(
    weekCheckins.length
      ? (weekCheckins.reduce((s, c) => s + c.total_score, 0) / (weekCheckins.length * 30)) * 45
      : 0
  )
  const monthScore = Math.round(
    monthCheckins.length
      ? (monthCheckins.reduce((s, c) => s + c.total_score, 0) / (monthCheckins.length * 30)) * 100
      : 0
  )
  const deepWorkHours = sumSessionHours(sessions, 'deep_work')

  // Chart data — last 14 days
  const trendData = Array.from({ length: 14 }, (_, i) => {
    const d = format(subDays(now, 13 - i), 'yyyy-MM-dd')
    const c = checkins.find(x => x.date === d)
    return { date: d, score: c?.total_score ?? 0 }
  })

  // Weekly targets
  const weeklyTargets = [
    {
      label: 'Deep work',
      actual: Math.round(deepWorkHours * 10) / 10,
      min: 20, max: 25, unit: 'h',
    },
    {
      label: 'AI / coding',
      actual: Math.round(sumSessionHours(sessions, 'ai_coding') * 10) / 10,
      min: 8, max: 15, unit: 'h',
    },
    {
      label: 'Applications',
      actual: weekCheckins.reduce((s, c) => s + ((c.scores as HabitScores).job_search ?? 0), 0),
      min: 10, max: 20, unit: '',
    },
    {
      label: 'German',
      actual: Math.round(sumSessionHours(sessions, 'german') * 10) / 10,
      min: 4, max: 5, unit: 'h',
    },
    {
      label: 'Gym sessions',
      actual: weekCheckins.filter(c => ((c.scores as HabitScores).workout ?? 0) > 0).length,
      min: 4, max: 5, unit: '',
    },
  ]

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-[#6e7681] text-[12px]">{format(now, 'EEEE, MMMM d, yyyy')}</p>
          <h1 className="text-[#e6edf3] text-lg font-medium mt-0.5">
            {greeting}, {name}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {streak > 0 && (
            <div className="bg-[#2d2a1a] border border-[#9e6a03] rounded-[6px] px-3 py-1.5 text-[12px] text-[#f0b429]">
              🔥 {streak}-day streak
            </div>
          )}
          <Link
            href="/checkin"
            className="bg-[#238636] hover:bg-[#2ea043] text-[#e6edf3] text-[13px] font-medium px-4 py-2 rounded-[6px] transition-colors"
          >
            {todayCheckin ? 'Edit today\'s check-in' : 'Start today\'s check-in'}
          </Link>
        </div>
      </div>

      {/* Daily quote */}
      <div className="mb-6">
        <DailyQuote />
      </div>

      {/* Stats row */}
      <ScoreStats
        todayScore={todayScore}
        weekScore={weekScore}
        monthScore={monthScore}
        deepWorkHours={deepWorkHours}
      />

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left */}
        <div className="space-y-4">
          <HabitList scores={todayCheckin?.scores as HabitScores ?? null} />
          <ScoreTrendChart data={trendData} />
        </div>

        {/* Right */}
        <div className="space-y-4">
          <WeeklyTargets targets={weeklyTargets} />
          <AiInsightBox endpoint="/api/ai/insight" />
        </div>
      </div>
    </div>
  )
}
