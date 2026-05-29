'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { format } from 'date-fns'
import { Play, Pause, Square, Coffee, Zap, Plus, X } from 'lucide-react'
import clsx from 'clsx'
import { createClient } from '@/lib/supabase'
import { StudySession, StudySubject, SUBJECTS } from '@/types'
import { useInterval } from '@/hooks/use-timer'
import RingTimer from '@/components/timer/ring-timer'
import PomoDots from '@/components/timer/pomo-dots'
import SubjectSelector from '@/components/timer/subject-selector'
import SessionLog from '@/components/timer/session-log'
import StatCard from '@/components/ui/stat-card'

type TimerState = 'idle' | 'running' | 'break'
type Mode = 'pomodoro' | 'custom' | 'stopwatch'

function fmt(s: number) {
  const m = Math.floor(s / 60), sec = s % 60
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}
function fmtH(s: number) {
  const m = Math.floor(s / 60)
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`
}

const UNDERSTANDING = ['Lost', 'Shaky', 'OK', 'Clear', 'Solid']

export default function TimerPage() {
  const [timerState, setTimerState] = useState<TimerState>('idle')
  const [mode, setMode] = useState<Mode>('pomodoro')
  const [subject, setSubject] = useState<StudySubject | null>(null)
  const [focusDuration, setFocusDuration] = useState(25)
  const [breakDuration, setBreakDuration] = useState(5)
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [elapsed, setElapsed] = useState(0)
  const [distractionCount, setDistractionCount] = useState(0)
  const [pomoDoneToday, setPomoDoneToday] = useState(0)
  const [quickNote, setQuickNote] = useState('')
  const [breakNote, setBreakNote] = useState('')
  const [understanding, setUnderstanding] = useState<number | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [todaySessions, setTodaySessions] = useState<StudySession[]>([])
  const [showLogModal, setShowLogModal] = useState(false)
  const [logDate, setLogDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [logSubject, setLogSubject] = useState<StudySubject | null>(null)
  const [logHours, setLogHours] = useState('0')
  const [logMinutes, setLogMinutes] = useState('30')
  const [logNotes, setLogNotes] = useState('')
  const [logUnderstanding, setLogUnderstanding] = useState<number | null>(null)
  const [loggingManual, setLoggingManual] = useState(false)
  const sessionStartRef = useRef<string | null>(null)
  const pendingRef = useRef<{ subject: StudySubject; elapsed: number; distractions: number; note: string; mode: Mode } | null>(null)

  useEffect(() => { loadSessions() }, []) // eslint-disable-line

  async function loadSessions() {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return
    const { data } = await supabase
      .from('study_sessions').select('*')
      .eq('user_id', session.user.id)
      .eq('date', format(new Date(), 'yyyy-MM-dd'))
      .order('started_at', { ascending: false })
    setTodaySessions((data ?? []) as StudySession[])
    setPomoDoneToday((data ?? []).length)
  }

  const tick = useCallback(() => {
    setTimeLeft(t => (t <= 1 ? 0 : t - 1))
    if (timerState === 'running' && !isPaused) setElapsed(e => e + 1)
  }, [timerState, isPaused])

  useInterval(tick, (timerState === 'running' && !isPaused) || timerState === 'break')

  useEffect(() => {
    if (timeLeft !== 0) return
    if (timerState === 'running') handlePomoComplete()
    else if (timerState === 'break') handleBreakEnd()
  }, [timeLeft]) // eslint-disable-line

  function handleStart() {
    if (!subject) return
    sessionStartRef.current = new Date().toISOString()
    setElapsed(0); setDistractionCount(0); setQuickNote('')
    setTimeLeft(mode === 'stopwatch' ? 0 : focusDuration * 60)
    setIsPaused(false); setTimerState('running')
  }

  function handlePomoComplete() {
    if (!subject) return
    pendingRef.current = { subject, elapsed, distractions: distractionCount, note: quickNote, mode }
    setBreakNote(''); setUnderstanding(null)
    setTimeLeft(breakDuration * 60); setTimerState('break')
  }

  async function savePending() {
    const p = pendingRef.current
    if (!p || !sessionStartRef.current) return
    await fetch('/api/timer', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject: p.subject, started_at: sessionStartRef.current,
        ended_at: new Date().toISOString(), duration_seconds: p.elapsed,
        distraction_count: p.distractions,
        focus_score: Math.max(0, 100 - p.distractions * 15),
        notes: breakNote || p.note || null,
        understanding_rating: understanding, mode: p.mode,
      }),
    })
    pendingRef.current = null; loadSessions()
  }

  async function handleBreakEnd() { await savePending(); setTimerState('idle'); setTimeLeft(focusDuration * 60) }
  async function skipBreak()      { await savePending(); setTimerState('idle'); setTimeLeft(focusDuration * 60) }

  async function handleStop() {
    if (timerState === 'running' && subject && elapsed > 30) {
      await fetch('/api/timer', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject, started_at: sessionStartRef.current, ended_at: new Date().toISOString(),
          duration_seconds: elapsed, distraction_count: distractionCount,
          focus_score: Math.max(0, 100 - distractionCount * 15), notes: quickNote || null, mode,
        }),
      })
      loadSessions()
    }
    setTimerState('idle'); setTimeLeft(focusDuration * 60); setElapsed(0); setIsPaused(false)
  }

  async function handleDeleteSession(id: string) {
    await fetch('/api/timer', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    setTodaySessions(prev => prev.filter(s => s.id !== id))
    setPomoDoneToday(p => Math.max(0, p - 1))
  }

  async function handleManualLog() {
    if (!logSubject) return
    const durationSecs = (parseInt(logHours) || 0) * 3600 + (parseInt(logMinutes) || 0) * 60
    if (durationSecs <= 0) return
    setLoggingManual(true)
    const startedAt = `${logDate}T09:00:00.000Z`
    const endedAt = new Date(new Date(startedAt).getTime() + durationSecs * 1000).toISOString()
    await fetch('/api/timer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject: logSubject, started_at: startedAt, ended_at: endedAt,
        duration_seconds: durationSecs, distraction_count: 0,
        notes: logNotes || null, understanding_rating: logUnderstanding,
        mode: 'custom',
      }),
    })
    setLoggingManual(false)
    setShowLogModal(false)
    setLogNotes(''); setLogUnderstanding(null); setLogHours('0'); setLogMinutes('30')
    loadSessions()
  }

  const todayFocusSecs = todaySessions.reduce((s, ss) => s + (ss.duration_seconds ?? 0), 0)
  const subjectColor = subject ? SUBJECTS.find(s => s.key === subject)?.color ?? '#4ade80' : '#30363d'
  const subjectLabel = subject ? SUBJECTS.find(s => s.key === subject)?.label : undefined
  const subjectTotals = SUBJECTS.map(s => ({
    ...s, seconds: todaySessions.filter(ss => ss.subject === s.key).reduce((sum, ss) => sum + (ss.duration_seconds ?? 0), 0),
  })).filter(s => s.seconds > 0)
  const maxSecs = Math.max(...subjectTotals.map(s => s.seconds), 1)

  if (timerState === 'idle') return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="text-[#6e7681] text-[12px]">{format(new Date(), 'EEEE, MMMM d')}</p>
          <h1 className="text-[#e6edf3] text-lg font-medium mt-0.5">Study timer</h1>
          {todayFocusSecs > 0 && <p className="text-[#8b949e] text-[12px] mt-0.5">Today: {fmtH(todayFocusSecs)} logged</p>}
        </div>
        <button onClick={() => setShowLogModal(true)}
          className="flex items-center gap-1.5 border border-[#30363d] text-[#8b949e] hover:border-[#484f58] hover:text-[#e6edf3] text-[12px] px-3 py-1.5 rounded-[6px] transition-colors">
          <Plus size={13} /> Log session manually
        </button>
      </div>

      {/* Manual log modal */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="bg-[#161b22] border border-[#30363d] rounded-[12px] w-full max-w-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[#e6edf3] text-[13px] font-medium">Log session manually</h2>
              <button onClick={() => setShowLogModal(false)} className="text-[#6e7681] hover:text-[#8b949e]"><X size={16} /></button>
            </div>
            <div>
              <p className="text-[#6e7681] text-[11px] mb-1.5">Date</p>
              <input type="date" value={logDate} onChange={e => setLogDate(e.target.value)}
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[13px] outline-none focus:border-[#4ade80] transition-colors" />
            </div>
            <div>
              <p className="text-[#6e7681] text-[11px] mb-1.5">Subject</p>
              <div className="flex flex-wrap gap-1.5">
                {SUBJECTS.map(s => (
                  <button key={s.key} onClick={() => setLogSubject(s.key)}
                    className={clsx('px-2.5 py-1 rounded-[6px] text-[12px] border transition-colors',
                      logSubject === s.key ? 'text-[#e6edf3]' : 'border-[#30363d] text-[#6e7681] hover:border-[#484f58]')}
                    style={logSubject === s.key ? { backgroundColor: s.color + '33', borderColor: s.color } : undefined}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[#6e7681] text-[11px] mb-1.5">Duration</p>
              <div className="flex items-center gap-2">
                <input type="number" min="0" max="12" value={logHours} onChange={e => setLogHours(e.target.value)}
                  className="w-16 bg-[#0d1117] border border-[#30363d] rounded-[6px] px-2 py-2 text-[#e6edf3] text-[13px] text-center outline-none focus:border-[#4ade80] transition-colors" />
                <span className="text-[#6e7681] text-[12px]">h</span>
                <input type="number" min="0" max="59" value={logMinutes} onChange={e => setLogMinutes(e.target.value)}
                  className="w-16 bg-[#0d1117] border border-[#30363d] rounded-[6px] px-2 py-2 text-[#e6edf3] text-[13px] text-center outline-none focus:border-[#4ade80] transition-colors" />
                <span className="text-[#6e7681] text-[12px]">min</span>
              </div>
            </div>
            <div>
              <p className="text-[#6e7681] text-[11px] mb-1.5">Notes (optional)</p>
              <input value={logNotes} onChange={e => setLogNotes(e.target.value)} placeholder="What did you work on?"
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[13px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58]" />
            </div>
            <div>
              <p className="text-[#6e7681] text-[11px] mb-1.5">Understanding (optional)</p>
              <div className="flex gap-1.5">
                {UNDERSTANDING.map((label, i) => (
                  <button key={i} onClick={() => setLogUnderstanding(logUnderstanding === i + 1 ? null : i + 1)}
                    className={clsx('flex-1 py-1.5 rounded-[6px] text-[11px] border transition-colors flex flex-col items-center',
                      logUnderstanding === i + 1 ? 'bg-[#1c2d1e] border-[#238636] text-[#4ade80]' : 'border-[#30363d] text-[#6e7681] hover:border-[#484f58]')}>
                    <span className="font-medium">{i + 1}</span>
                    <span className="text-[10px]">{label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button onClick={handleManualLog} disabled={loggingManual || !logSubject || (parseInt(logHours) === 0 && parseInt(logMinutes) === 0)}
                className="flex-1 bg-[#238636] hover:bg-[#2ea043] disabled:opacity-50 text-[#e6edf3] text-[13px] font-medium py-2 rounded-[6px] transition-colors">
                {loggingManual ? 'Saving...' : 'Log session'}
              </button>
              <button onClick={() => setShowLogModal(false)}
                className="px-4 text-[#8b949e] text-[13px] border border-[#30363d] rounded-[6px] hover:border-[#484f58] transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-5 space-y-5">
          <div className="flex gap-1 p-0.5 bg-[#21262d] rounded-[6px]">
            {(['pomodoro', 'custom', 'stopwatch'] as Mode[]).map(m => (
              <button key={m} onClick={() => { setMode(m); setTimeLeft(m === 'stopwatch' ? 0 : focusDuration * 60) }}
                className={clsx('flex-1 py-1.5 rounded-[4px] text-[12px] capitalize transition-colors', mode === m ? 'bg-[#161b22] text-[#e6edf3]' : 'text-[#6e7681] hover:text-[#8b949e]')}>
                {m}
              </button>
            ))}
          </div>
          <div className="flex justify-center">
            <RingTimer
              progress={mode === 'stopwatch' ? 1 : timeLeft / (focusDuration * 60)}
              timeDisplay={mode === 'stopwatch' ? '00:00' : fmt(timeLeft)}
              subDisplay={subjectLabel ?? 'Select a subject'} color={subjectColor} />
          </div>
          <SubjectSelector value={subject} onChange={setSubject} />
          {mode !== 'stopwatch' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[#6e7681] text-[11px] mb-1.5">Focus</p>
                <div className="flex gap-1">
                  {[25, 50].map(d => (
                    <button key={d} onClick={() => { setFocusDuration(d); setTimeLeft(d * 60) }}
                      className={clsx('flex-1 py-1.5 text-[12px] rounded-[6px] border transition-colors', focusDuration === d ? 'bg-[#1c2d1e] border-[#238636] text-[#4ade80]' : 'border-[#30363d] text-[#6e7681] hover:border-[#484f58]')}>
                      {d}m
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[#6e7681] text-[11px] mb-1.5">Break</p>
                <div className="flex gap-1">
                  {[5, 10, 15].map(d => (
                    <button key={d} onClick={() => setBreakDuration(d)}
                      className={clsx('flex-1 py-1.5 text-[12px] rounded-[6px] border transition-colors', breakDuration === d ? 'bg-[#1a2633] border-[#2563ab] text-[#60a5fa]' : 'border-[#30363d] text-[#6e7681] hover:border-[#484f58]')}>
                      {d}m
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-center pt-1">
            <button onClick={handleStart} disabled={!subject}
              className="w-14 h-14 rounded-full bg-[#238636] hover:bg-[#2ea043] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors">
              <Play size={22} fill="white" className="text-white ml-0.5" />
            </button>
          </div>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Focus today" value={fmtH(todayFocusSecs)} accent="green" />
            <StatCard label="Pomos done" value={String(pomoDoneToday)} accent="blue" />
            <StatCard label="Distractions" value="0" accent="amber" />
            <StatCard label="Avg focus" value="—" accent="purple" />
          </div>
          <SessionLog sessions={todaySessions} onDelete={handleDeleteSession} />
          {subjectTotals.length > 0 && (
            <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4">
              <h2 className="text-[#e6edf3] text-[13px] font-medium mb-3">Time by subject</h2>
              {subjectTotals.map(s => (
                <div key={s.key} className="mb-2.5">
                  <div className="flex justify-between mb-1">
                    <span className="text-[#8b949e] text-[12px]">{s.label}</span>
                    <span className="text-[#6e7681] text-[11px]">{fmtH(s.seconds)}</span>
                  </div>
                  <div className="w-full bg-[#21262d] rounded-full h-1.5">
                    <div className="h-full rounded-full" style={{ width: `${(s.seconds / maxSecs) * 100}%`, backgroundColor: s.color }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  if (timerState === 'running') return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-[#6e7681] text-[12px]">Session {pomoDoneToday + 1} · {subjectLabel}</p>
          <h1 className="text-[#e6edf3] text-lg font-medium mt-0.5">{isPaused ? 'Paused' : 'Running…'}</h1>
        </div>
        <button onClick={() => setDistractionCount(d => d + 1)}
          className="flex items-center gap-1.5 bg-[#2d1a1a] border border-[#8b3030] text-[#f85149] text-[12px] px-3 py-1.5 rounded-[6px] hover:bg-[#3d2020] transition-colors">
          <Zap size={12} /> Log distraction
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-5 space-y-5">
          <PomoDots done={pomoDoneToday} active />
          <div className="flex justify-center">
            <RingTimer
              progress={mode === 'stopwatch' ? 1 : timeLeft / (focusDuration * 60)}
              timeDisplay={mode === 'stopwatch' ? fmt(elapsed) : fmt(timeLeft)}
              subDisplay={subjectLabel} color={subjectColor} />
          </div>
          {distractionCount > 0 && (
            <p className="text-center text-[#f85149] text-[12px]">⚡ {distractionCount} distraction{distractionCount > 1 ? 's' : ''}</p>
          )}
          <div className="flex justify-center gap-4">
            <button onClick={() => { pendingRef.current = { subject: subject!, elapsed, distractions: distractionCount, note: quickNote, mode }; setBreakNote(''); setUnderstanding(null); setTimeLeft(breakDuration * 60); setTimerState('break') }}
              className="w-11 h-11 rounded-full bg-[#1a2633] border border-[#2563ab] flex items-center justify-center hover:bg-[#213347] transition-colors">
              <Coffee size={16} className="text-[#60a5fa]" />
            </button>
            <button onClick={() => setIsPaused(p => !p)}
              className={clsx('w-14 h-14 rounded-full flex items-center justify-center transition-colors', isPaused ? 'bg-[#238636] hover:bg-[#2ea043]' : 'bg-[#2d2a1a] border border-[#9e6a03] hover:bg-[#3d3820]')}>
              {isPaused ? <Play size={20} fill="white" className="text-white ml-0.5" /> : <Pause size={20} className="text-[#f0b429]" />}
            </button>
            <button onClick={handleStop}
              className="w-11 h-11 rounded-full bg-[#2d1a1a] border border-[#8b3030] flex items-center justify-center hover:bg-[#3d2020] transition-colors">
              <Square size={16} fill="#f85149" className="text-[#f85149]" />
            </button>
          </div>
          <div>
            <label className="block text-[#6e7681] text-[11px] mb-1.5">Quick note</label>
            <textarea value={quickNote} onChange={e => setQuickNote(e.target.value)}
              placeholder="What are you working on right now?" rows={2}
              className="w-full bg-[#21262d] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[13px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58] resize-none" />
          </div>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="This session" value={fmtH(elapsed)} accent="green" />
            <StatCard label="Distractions" value={String(distractionCount)} accent={distractionCount > 3 ? 'red' : 'amber'} />
            <StatCard label="Total today" value={fmtH(todayFocusSecs + elapsed)} accent="blue" />
            <StatCard label="Focus score" value={`${Math.max(0, 100 - distractionCount * 15)}%`} accent="purple" />
          </div>
          <SessionLog sessions={todaySessions} onDelete={handleDeleteSession} />
        </div>
      </div>
    </div>
  )

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="bg-[#1a2633] border border-[#2563ab] rounded-[8px] px-5 py-4 mb-6 flex items-center justify-between">
        <div>
          <p className="text-[#60a5fa] text-[13px] font-medium">Step away from the screen</p>
          <p className="text-[#8b949e] text-[12px] mt-0.5">Next pomodoro in {fmt(timeLeft)} · {pomoDoneToday} of 8 done today</p>
        </div>
        <button onClick={skipBreak} className="text-[#60a5fa] text-[12px] border border-[#2563ab] px-3 py-1.5 rounded-[6px] hover:bg-[#213347] transition-colors">Skip break</button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-5 flex flex-col items-center gap-5">
          <RingTimer progress={timeLeft / (breakDuration * 60)} timeDisplay={fmt(timeLeft)} subDisplay="Break" color="#60a5fa" />
          <button onClick={() => setTimeLeft(15 * 60)} className="text-[#8b949e] text-[12px] border border-[#30363d] px-4 py-1.5 rounded-[6px] hover:border-[#484f58] transition-colors">Long break (15m)</button>
        </div>
        <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-5 space-y-4">
          <h2 className="text-[#e6edf3] text-[13px] font-medium">Pomo wrap-up</h2>
          <div>
            <label className="block text-[#8b949e] text-[12px] mb-1.5">What did you work on?</label>
            <textarea value={breakNote} onChange={e => setBreakNote(e.target.value)}
              placeholder="Describe what you focused on…" rows={3}
              className="w-full bg-[#21262d] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[13px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58] resize-none" />
          </div>
          <div>
            <p className="text-[#8b949e] text-[12px] mb-2">Understanding check</p>
            <div className="flex gap-1.5">
              {UNDERSTANDING.map((label, i) => (
                <button key={i} onClick={() => setUnderstanding(i + 1)}
                  className={clsx('flex-1 py-2 rounded-[6px] text-[11px] border transition-colors flex flex-col items-center',
                    understanding === i + 1 ? 'bg-[#1c2d1e] border-[#238636] text-[#4ade80]' : 'border-[#30363d] text-[#6e7681] hover:border-[#484f58]')}>
                  <span className="font-medium">{i + 1}</span>
                  <span className="text-[10px]">{label}</span>
                </button>
              ))}
            </div>
          </div>
          <button onClick={skipBreak} className="w-full bg-[#238636] hover:bg-[#2ea043] text-[#e6edf3] text-[13px] font-medium py-2.5 rounded-[6px] transition-colors">
            Start next pomodoro →
          </button>
        </div>
      </div>
    </div>
  )
}
