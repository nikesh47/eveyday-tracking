'use client'

import { useState, useEffect } from 'react'
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  startOfWeek, endOfWeek, isSameMonth, parseISO,
} from 'date-fns'
import { createClient } from '@/lib/supabase'
import { DailyCheckin, StudySession, HABITS, SUBJECTS } from '@/types'
import clsx from 'clsx'
import { LayoutGrid, List, X, Pencil } from 'lucide-react'
import { useRouter } from 'next/navigation'

function getScoreBg(score: number): string {
  const pct = score / 30
  if (pct >= 0.9) return 'rgba(74,222,128,0.22)'
  if (pct >= 0.7) return 'rgba(74,222,128,0.14)'
  if (pct >= 0.5) return 'rgba(240,180,41,0.12)'
  if (pct >= 0.3) return 'rgba(248,81,73,0.12)'
  return 'rgba(248,81,73,0.06)'
}

function MonthGrid({
  label, checkins, onDayClick, selectedDay,
}: {
  label: string
  checkins: DailyCheckin[]
  onDayClick: (day: string) => void
  selectedDay: string | null
}) {
  const monthDate = parseISO(checkins[0]?.date ?? label + '-01')
  const monthStart = startOfMonth(monthDate)
  const monthEnd = endOfMonth(monthDate)
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd })
  const checkinMap = new Map(checkins.map(c => [c.date, c]))

  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-[#21262d] flex items-center justify-between">
        <span className="text-[#8b949e] text-[12px] font-medium">{label}</span>
        <span className="text-[#484f58] text-[11px]">{checkins.length} check-ins</span>
      </div>
      <div className="p-3">
        <div className="grid grid-cols-7 gap-1 mb-1">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <div key={i} className="text-center text-[#484f58] text-[10px] py-0.5">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((day, i) => {
            const ds = format(day, 'yyyy-MM-dd')
            const checkin = checkinMap.get(ds)
            const inMonth = isSameMonth(day, monthStart)
            const isSelected = selectedDay === ds

            return (
              <button key={i}
                onClick={() => checkin && inMonth && onDayClick(ds)}
                className={clsx(
                  'aspect-square rounded-[3px] text-[9px] flex items-center justify-center transition-colors',
                  !inMonth ? 'opacity-0 cursor-default' : '',
                  isSelected ? 'ring-1 ring-[#4ade80]' : '',
                  checkin ? 'cursor-pointer' : 'cursor-default bg-[#21262d]',
                )}
                style={checkin ? { backgroundColor: getScoreBg(checkin.total_score) } : undefined}
              >
                {checkin && inMonth ? (
                  <span className="text-[#8b949e]">{checkin.total_score}</span>
                ) : inMonth ? (
                  <span className="text-[#30363d]">{format(day, 'd')}</span>
                ) : null}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default function HistoryPage() {
  const [checkins, setCheckins] = useState<DailyCheckin[]>([])
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [view, setView] = useState<'calendar' | 'list'>('calendar')
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      setLoading(true)
      const [{ data: c }, { data: s }] = await Promise.all([
        supabase.from('daily_checkins').select('*').order('date', { ascending: false }),
        supabase.from('study_sessions').select('id,date,subject,duration_seconds,notes,understanding_rating').order('date', { ascending: false }),
      ])
      setCheckins((c as DailyCheckin[]) ?? [])
      setSessions((s as StudySession[]) ?? [])
      setLoading(false)
    }
    load()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Group checkins by month
  const byMonth = new Map<string, DailyCheckin[]>()
  for (const c of checkins) {
    const key = c.date.slice(0, 7)
    if (!byMonth.has(key)) byMonth.set(key, [])
    byMonth.get(key)!.push(c)
  }
  const months = Array.from(byMonth.entries()).sort((a, b) => b[0].localeCompare(a[0]))

  const selCheckin = selectedDay ? checkins.find(c => c.date === selectedDay) : null
  const selSessions = selectedDay ? sessions.filter(s => s.date === selectedDay) : []

  const MOOD_EMOJI = ['😞', '😕', '😐', '😊', '😄']

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[#e6edf3] text-[14px] font-medium">History log</h1>
          <p className="text-[#6e7681] text-[11px] mt-0.5">{checkins.length} check-ins recorded</p>
        </div>
        <div className="flex rounded-[6px] border border-[#30363d] overflow-hidden">
          <button onClick={() => setView('calendar')}
            className={clsx('p-2 transition-colors', view === 'calendar' ? 'bg-[#21262d] text-[#e6edf3]' : 'text-[#6e7681] hover:text-[#8b949e]')}>
            <LayoutGrid size={14} />
          </button>
          <button onClick={() => setView('list')}
            className={clsx('p-2 border-l border-[#30363d] transition-colors', view === 'list' ? 'bg-[#21262d] text-[#e6edf3]' : 'text-[#6e7681] hover:text-[#8b949e]')}>
            <List size={14} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-[#484f58] text-[13px]">Loading...</div>
      ) : checkins.length === 0 ? (
        <div className="text-center py-16 text-[#484f58] text-[13px]">No check-ins yet. Start your daily practice!</div>
      ) : (
        <div className="flex gap-4 items-start">
          <div className="flex-1 min-w-0">
            {/* Calendar view */}
            {view === 'calendar' && (
              <div className="grid grid-cols-3 gap-3">
                {months.map(([key, mCheckins]) => (
                  <MonthGrid
                    key={key}
                    label={format(parseISO(mCheckins[0].date), 'MMMM yyyy')}
                    checkins={mCheckins}
                    onDayClick={setSelectedDay}
                    selectedDay={selectedDay}
                  />
                ))}
              </div>
            )}

            {/* List view */}
            {view === 'list' && (
              <div className="space-y-2">
                {checkins.map(c => {
                  const isSelected = selectedDay === c.date
                  return (
                    <button key={c.id}
                      onClick={() => setSelectedDay(isSelected ? null : c.date)}
                      className={clsx(
                        'w-full text-left bg-[#161b22] border rounded-[8px] p-3 hover:border-[#484f58] transition-colors',
                        isSelected ? 'border-[#4ade80]' : 'border-[#30363d]',
                      )}>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[#8b949e] text-[12px] font-medium">
                              {format(parseISO(c.date), 'EEEE, MMM d, yyyy')}
                            </span>
                            {c.mood && <span className="text-[13px]">{MOOD_EMOJI[c.mood - 1]}</span>}
                          </div>
                          {c.reflection_proud && (
                            <p className="text-[#484f58] text-[11px] truncate mt-0.5">{c.reflection_proud}</p>
                          )}
                        </div>
                        <span className={clsx('text-[12px] font-medium px-2 py-0.5 rounded-[4px] shrink-0',
                          c.total_score / 30 >= 0.7 ? 'bg-[#1c2d1e] text-[#4ade80]' :
                          c.total_score / 30 >= 0.5 ? 'bg-[#2d2a1a] text-[#f0b429]' : 'bg-[#2d1a1a] text-[#f85149]',
                        )}>
                          {c.total_score}/30
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Side panel */}
          {selectedDay && selCheckin && (
            <div className="w-72 shrink-0 bg-[#161b22] border border-[#30363d] rounded-[8px] p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[#e6edf3] text-[13px] font-medium">
                  {format(parseISO(selectedDay), 'MMM d, yyyy')}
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

              <div className="flex items-center gap-2">
                <span className={clsx('text-[13px] font-medium px-2 py-0.5 rounded-[4px]',
                  selCheckin.total_score / 30 >= 0.7 ? 'bg-[#1c2d1e] text-[#4ade80]' :
                  selCheckin.total_score / 30 >= 0.5 ? 'bg-[#2d2a1a] text-[#f0b429]' : 'bg-[#2d1a1a] text-[#f85149]',
                )}>
                  {selCheckin.total_score}/30
                </span>
                {selCheckin.mood && (
                  <span className="text-[14px]">{MOOD_EMOJI[selCheckin.mood - 1]}</span>
                )}
              </div>

              <div className="space-y-1">
                <p className="text-[#6e7681] text-[11px]">Habits</p>
                {HABITS.map(h => {
                  const score = (selCheckin.scores as Record<string, number>)[h.key] ?? 0
                  return (
                    <div key={h.key as string} className="flex items-center justify-between gap-2">
                      <span className="text-[#6e7681] text-[11px] truncate flex-1">{h.label}</span>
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

              {selCheckin.reflection_distraction && (
                <div>
                  <p className="text-[#6e7681] text-[11px] mb-1">Biggest distraction</p>
                  <p className="text-[#8b949e] text-[11px] leading-relaxed">{selCheckin.reflection_distraction}</p>
                </div>
              )}

              {selCheckin.reflection_tomorrow && (
                <div>
                  <p className="text-[#6e7681] text-[11px] mb-1">Tomorrow</p>
                  <p className="text-[#8b949e] text-[11px] leading-relaxed">{selCheckin.reflection_tomorrow}</p>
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
          )}
        </div>
      )}
    </div>
  )
}
