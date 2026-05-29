'use client'

import { useState, useEffect } from 'react'
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  startOfWeek, endOfWeek, isSameMonth, isToday, isFuture,
  addMonths, subMonths, parseISO,
} from 'date-fns'
import { ChevronLeft, ChevronRight, X, Pencil } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { DailyCheckin, CalendarEvent, StudySession, HABITS, SUBJECTS } from '@/types'
import clsx from 'clsx'

const EVENT_COLORS: Record<string, string> = {
  plan: '#4ade80',
  goal: '#a78bfa',
  note: '#60a5fa',
  deadline: '#f85149',
}

function getScoreBg(score: number | null): string {
  if (score === null) return ''
  const pct = score / 30
  if (pct >= 0.9) return 'rgba(74,222,128,0.18)'
  if (pct >= 0.7) return 'rgba(74,222,128,0.12)'
  if (pct >= 0.5) return 'rgba(240,180,41,0.10)'
  if (pct >= 0.3) return 'rgba(248,81,73,0.10)'
  return 'rgba(248,81,73,0.06)'
}

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [viewMode, setViewMode] = useState<'score' | 'plan'>('score')
  const [checkins, setCheckins] = useState<DailyCheckin[]>([])
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [futureDay, setFutureDay] = useState<string | null>(null)
  const [planTitle, setPlanTitle] = useState('')
  const [planType, setPlanType] = useState<'plan' | 'note' | 'deadline'>('plan')
  const [noteTitle, setNoteTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      setLoading(true)
      const monthStart = format(startOfMonth(currentMonth), 'yyyy-MM-dd')
      const monthEnd = format(endOfMonth(currentMonth), 'yyyy-MM-dd')
      const [{ data: c }, { data: e }, { data: s }] = await Promise.all([
        supabase.from('daily_checkins').select('*').gte('date', monthStart).lte('date', monthEnd).order('date'),
        supabase.from('calendar_events').select('*').gte('date', monthStart).lte('date', monthEnd).order('date'),
        supabase.from('study_sessions').select('id,date,subject,duration_seconds').gte('date', monthStart).lte('date', monthEnd),
      ])
      setCheckins((c as DailyCheckin[]) ?? [])
      setEvents((e as CalendarEvent[]) ?? [])
      setSessions((s as StudySession[]) ?? [])
      setLoading(false)
    }
    load()
  }, [currentMonth]) // eslint-disable-line react-hooks/exhaustive-deps

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd })
  const weeks: Date[][] = []
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7))

  function getCheckin(date: Date) {
    return checkins.find(c => c.date === format(date, 'yyyy-MM-dd'))
  }
  function getDayEvents(date: Date) {
    return events.filter(e => e.date === format(date, 'yyyy-MM-dd'))
  }
  function getWeekTotal(week: Date[]) {
    const wc = week.filter(d => isSameMonth(d, currentMonth))
      .map(d => getCheckin(d)).filter(Boolean) as DailyCheckin[]
    if (!wc.length) return null
    return wc.reduce((s, c) => s + c.total_score, 0)
  }

  function handleDayClick(date: Date) {
    if (!isSameMonth(date, currentMonth)) return
    const ds = format(date, 'yyyy-MM-dd')
    if (isFuture(date) && !isToday(date)) {
      setFutureDay(futureDay === ds ? null : ds)
      setSelectedDay(null)
      setPlanTitle('')
    } else {
      setSelectedDay(selectedDay === ds ? null : ds)
      setFutureDay(null)
      setNoteTitle('')
    }
  }

  async function handleAddPlan(date: string, title: string, type: string) {
    if (!title.trim()) return
    setSaving(true)
    const res = await fetch('/api/calendar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, title: title.trim(), type, goal_id: null }),
    })
    const { event } = await res.json()
    if (event) setEvents(prev => [...prev, event as CalendarEvent])
    setSaving(false)
  }

  const selCheckin = selectedDay ? checkins.find(c => c.date === selectedDay) : null
  const selSessions = selectedDay ? sessions.filter(s => s.date === selectedDay) : []
  const selEvents = selectedDay ? events.filter(e => e.date === selectedDay) : []
  const futEvents = futureDay ? events.filter(e => e.date === futureDay) : []

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="w-7 h-7 rounded-[6px] border border-[#30363d] flex items-center justify-center text-[#8b949e] hover:text-[#e6edf3] transition-colors">
            <ChevronLeft size={14} />
          </button>
          <span className="text-[#e6edf3] text-[14px] font-medium w-32 text-center">
            {format(currentMonth, 'MMMM yyyy')}
          </span>
          <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="w-7 h-7 rounded-[6px] border border-[#30363d] flex items-center justify-center text-[#8b949e] hover:text-[#e6edf3] transition-colors">
            <ChevronRight size={14} />
          </button>
          <button onClick={() => setCurrentMonth(new Date())}
            className="ml-2 px-2.5 py-1 text-[11px] border border-[#30363d] rounded-[6px] text-[#6e7681] hover:border-[#484f58] transition-colors">
            Today
          </button>
        </div>
        <div className="flex rounded-[6px] border border-[#30363d] overflow-hidden">
          <button onClick={() => setViewMode('score')}
            className={clsx('px-3 py-1.5 text-[12px] transition-colors', viewMode === 'score' ? 'bg-[#21262d] text-[#e6edf3]' : 'text-[#6e7681] hover:text-[#8b949e]')}>
            Score
          </button>
          <button onClick={() => setViewMode('plan')}
            className={clsx('px-3 py-1.5 text-[12px] border-l border-[#30363d] transition-colors', viewMode === 'plan' ? 'bg-[#21262d] text-[#e6edf3]' : 'text-[#6e7681] hover:text-[#8b949e]')}>
            Plan
          </button>
        </div>
      </div>

      <div className="flex gap-4 items-start">
        {/* Calendar grid */}
        <div className="flex-1 bg-[#161b22] border border-[#30363d] rounded-[8px] overflow-hidden">
          {/* Day headers */}
          <div className="grid grid-cols-8 border-b border-[#21262d]">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
              <div key={d} className="py-2 text-center text-[#6e7681] text-[11px]">{d}</div>
            ))}
            <div className="py-2 text-center text-[#484f58] text-[11px]">Wk</div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-[#484f58] text-[13px]">Loading...</div>
          ) : weeks.map((week, wi) => {
            const weekTotal = getWeekTotal(week)
            const inMonthDays = week.filter(d => isSameMonth(d, currentMonth)).length
            const maxWeekScore = inMonthDays * 30
            const weekPct = weekTotal !== null ? weekTotal / maxWeekScore : null

            return (
              <div key={wi} className="grid grid-cols-8 border-b border-[#21262d] last:border-b-0">
                {week.map((day, di) => {
                  const checkin = getCheckin(day)
                  const dayEvents = getDayEvents(day)
                  const inMonth = isSameMonth(day, currentMonth)
                  const ds = format(day, 'yyyy-MM-dd')
                  const isSelected = selectedDay === ds || futureDay === ds
                  const isFutureDay = isFuture(day) && !isToday(day)
                  const bg = viewMode === 'score' && inMonth && checkin
                    ? getScoreBg(checkin.total_score)
                    : ''

                  return (
                    <button key={di}
                      onClick={() => handleDayClick(day)}
                      className={clsx(
                        'min-h-[76px] p-2 text-left transition-colors relative border-r border-[#21262d]',
                        inMonth ? 'cursor-pointer hover:bg-[#1c2028]' : 'cursor-default',
                        isSelected ? 'ring-1 ring-inset ring-[#4ade80]' : '',
                        isToday(day) && !isSelected ? 'ring-1 ring-inset ring-[#238636]' : '',
                        !inMonth ? 'opacity-25' : '',
                      )}
                      style={bg ? { backgroundColor: bg } : undefined}
                    >
                      <span className={clsx(
                        'text-[11px] font-medium',
                        isToday(day) ? 'text-[#4ade80]' :
                        isFutureDay && inMonth ? 'text-[#484f58]' :
                        inMonth ? 'text-[#8b949e]' : 'text-[#30363d]',
                      )}>
                        {format(day, 'd')}
                      </span>

                      {dayEvents.length > 0 && (
                        <div className="flex flex-wrap gap-0.5 mt-1">
                          {dayEvents.slice(0, 3).map(ev => (
                            <div key={ev.id} className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: EVENT_COLORS[ev.type] ?? '#4ade80' }} />
                          ))}
                          {dayEvents.length > 3 && <span className="text-[#484f58] text-[9px]">+{dayEvents.length - 3}</span>}
                        </div>
                      )}

                      {checkin && viewMode === 'score' && (
                        <span className={clsx(
                          'absolute bottom-1.5 right-1.5 text-[10px] font-medium px-1 rounded-[3px]',
                          checkin.total_score / 30 >= 0.7 ? 'bg-[#1c2d1e] text-[#4ade80]' :
                          checkin.total_score / 30 >= 0.5 ? 'bg-[#2d2a1a] text-[#f0b429]' : 'bg-[#2d1a1a] text-[#f85149]',
                        )}>
                          {checkin.total_score}
                        </span>
                      )}
                    </button>
                  )
                })}

                {/* Week total */}
                <div className="min-h-[76px] flex flex-col items-center justify-center gap-0.5">
                  {weekTotal !== null ? (
                    <>
                      <span className={clsx('text-[12px] font-medium',
                        weekPct !== null && weekPct >= 0.7 ? 'text-[#4ade80]' :
                        weekPct !== null && weekPct >= 0.5 ? 'text-[#f0b429]' : 'text-[#f85149]',
                      )}>
                        {weekTotal}
                      </span>
                      <span className="text-[#484f58] text-[10px]">/{maxWeekScore}</span>
                    </>
                  ) : (
                    <span className="text-[#30363d] text-[11px]">—</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Side panel — past/today day */}
        {selectedDay && (
          <div className="w-72 shrink-0 bg-[#161b22] border border-[#30363d] rounded-[8px] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[#e6edf3] text-[13px] font-medium">
                {format(parseISO(selectedDay), 'EEEE, MMM d')}
              </h2>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => router.push(`/checkin?date=${selectedDay}`)}
                  className="flex items-center gap-1 text-[#6e7681] hover:text-[#4ade80] text-[11px] transition-colors px-1.5 py-1 rounded"
                  title="Edit check-in">
                  <Pencil size={11} /> Edit
                </button>
                <button onClick={() => setSelectedDay(null)} className="text-[#6e7681] hover:text-[#8b949e] p-1">
                  <X size={14} />
                </button>
              </div>
            </div>

            {selCheckin ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className={clsx('text-[13px] font-medium px-2 py-0.5 rounded-[4px]',
                    selCheckin.total_score / 30 >= 0.7 ? 'bg-[#1c2d1e] text-[#4ade80]' :
                    selCheckin.total_score / 30 >= 0.5 ? 'bg-[#2d2a1a] text-[#f0b429]' : 'bg-[#2d1a1a] text-[#f85149]',
                  )}>
                    {selCheckin.total_score}/30
                  </span>
                  {selCheckin.mood && (
                    <span className="text-[14px]">
                      {['😞', '😕', '😐', '😊', '😄'][selCheckin.mood - 1]}
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <p className="text-[#6e7681] text-[11px] mb-1">Habits</p>
                  {HABITS.map(h => {
                    const score = (selCheckin.scores as Record<string, number>)[h.key] ?? 0
                    return (
                      <div key={h.key as string} className="flex items-center justify-between gap-2">
                        <span className="text-[#6e7681] text-[11px] truncate">{h.label}</span>
                        <span className={clsx('text-[11px] font-medium w-4 text-right shrink-0',
                          score === 3 ? 'text-[#4ade80]' : score === 2 ? 'text-[#f0b429]' :
                          score === 1 ? 'text-[#f85149]' : 'text-[#484f58]',
                        )}>
                          {score}
                        </span>
                      </div>
                    )
                  })}
                </div>

                {selCheckin.reflection_priorities && (
                  <div>
                    <p className="text-[#6e7681] text-[11px] mb-1">Priorities</p>
                    <p className="text-[#8b949e] text-[11px] leading-relaxed">{selCheckin.reflection_priorities}</p>
                  </div>
                )}

                {selCheckin.reflection_proud && (
                  <div>
                    <p className="text-[#6e7681] text-[11px] mb-1">Proud of</p>
                    <p className="text-[#8b949e] text-[11px] leading-relaxed">{selCheckin.reflection_proud}</p>
                  </div>
                )}

                {selSessions.length > 0 && (
                  <div>
                    <p className="text-[#6e7681] text-[11px] mb-1">Study sessions</p>
                    {selSessions.map(s => {
                      const subj = SUBJECTS.find(x => x.key === s.subject)
                      const mins = s.duration_seconds ? Math.round(s.duration_seconds / 60) : 0
                      return (
                        <div key={s.id} className="flex items-center gap-2 py-0.5">
                          <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: subj?.color ?? '#8b949e' }} />
                          <span className="text-[#8b949e] text-[11px]">{subj?.label ?? s.subject}</span>
                          <span className="text-[#484f58] text-[11px] ml-auto">{mins}m</span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[#484f58] text-[12px]">No check-in for this day.</p>
            )}

            {selEvents.length > 0 && (
              <div>
                <p className="text-[#6e7681] text-[11px] mb-1">Plans & notes</p>
                {selEvents.map(ev => (
                  <div key={ev.id} className="flex items-center gap-2 py-0.5">
                    <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: EVENT_COLORS[ev.type] ?? '#4ade80' }} />
                    <span className={clsx('text-[11px]', ev.completed ? 'line-through text-[#484f58]' : 'text-[#8b949e]')}>{ev.title}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-[#21262d] pt-3 space-y-2">
              <p className="text-[#6e7681] text-[11px]">Add note</p>
              <input value={noteTitle} onChange={e => setNoteTitle(e.target.value)}
                placeholder="Note title..."
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-[6px] px-2.5 py-1.5 text-[#e6edf3] text-[12px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58]" />
              <button
                onClick={async () => { await handleAddPlan(selectedDay, noteTitle, 'note'); setNoteTitle('') }}
                disabled={saving || !noteTitle.trim()}
                className="w-full bg-[#21262d] hover:bg-[#30363d] disabled:opacity-50 text-[#8b949e] text-[12px] py-1.5 rounded-[6px] transition-colors">
                {saving ? 'Saving...' : 'Add note'}
              </button>
            </div>
          </div>
        )}

        {/* Side panel — future day */}
        {futureDay && (
          <div className="w-72 shrink-0 bg-[#161b22] border border-[#30363d] rounded-[8px] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[#e6edf3] text-[13px] font-medium">
                {format(parseISO(futureDay), 'EEEE, MMM d')}
              </h2>
              <button onClick={() => setFutureDay(null)} className="text-[#6e7681] hover:text-[#8b949e]">
                <X size={14} />
              </button>
            </div>

            <div className="space-y-2">
              <input value={planTitle} onChange={e => setPlanTitle(e.target.value)}
                placeholder="Plan title *"
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-[6px] px-2.5 py-2 text-[#e6edf3] text-[12px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58]" />

              <div className="flex gap-1.5">
                {(['plan', 'note', 'deadline'] as const).map(t => (
                  <button key={t} onClick={() => setPlanType(t)}
                    className={clsx('px-2.5 py-1 rounded-[4px] text-[11px] border capitalize transition-colors',
                      planType === t ? 'bg-[#1c2d1e] border-[#238636] text-[#4ade80]' : 'border-[#30363d] text-[#6e7681] hover:border-[#484f58]')}>
                    {t}
                  </button>
                ))}
              </div>

              <button
                onClick={async () => { await handleAddPlan(futureDay, planTitle, planType); setPlanTitle('') }}
                disabled={saving || !planTitle.trim()}
                className="w-full bg-[#238636] hover:bg-[#2ea043] disabled:opacity-50 text-[#e6edf3] text-[12px] font-medium py-2 rounded-[6px] transition-colors">
                {saving ? 'Saving...' : 'Add plan'}
              </button>
            </div>

            {futEvents.length > 0 && (
              <div className="border-t border-[#21262d] pt-3">
                <p className="text-[#6e7681] text-[11px] mb-1.5">Existing plans</p>
                {futEvents.map(ev => (
                  <div key={ev.id} className="flex items-center gap-2 py-0.5">
                    <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: EVENT_COLORS[ev.type] ?? '#4ade80' }} />
                    <span className="text-[#8b949e] text-[11px]">{ev.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
