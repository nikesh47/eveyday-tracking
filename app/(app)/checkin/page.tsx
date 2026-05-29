'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { format, parseISO } from 'date-fns'
import { createClient } from '@/lib/supabase'
import { HABITS, HabitScores } from '@/types'
import HabitScorer from '@/components/checkin/habit-scorer'
import ReflectionForm, { Reflections } from '@/components/checkin/reflection-form'
import MoodSelector from '@/components/checkin/mood-selector'

const emptyScores = (): HabitScores =>
  Object.fromEntries(HABITS.map(h => [h.key, 0])) as HabitScores

const emptyReflections = (): Reflections => ({
  priorities: '', proud: '', distraction: '', tomorrow: '',
})

function CheckinContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const dateParam = searchParams.get('date')
  const today = format(new Date(), 'yyyy-MM-dd')
  const targetDate = dateParam ?? today
  const isToday = targetDate === today
  const displayDate = format(parseISO(targetDate), 'EEEE, MMMM d')

  const [scores, setScores] = useState<HabitScores>(emptyScores())
  const [reflections, setReflections] = useState<Reflections>(emptyReflections())
  const [mood, setMood] = useState<number | null>(null)
  const [isExisting, setIsExisting] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { router.push('/login'); return }

      const { data } = await supabase
        .from('daily_checkins')
        .select('*')
        .eq('user_id', session.user.id)
        .eq('date', targetDate)
        .maybeSingle()

      if (data) {
        setScores(data.scores as HabitScores)
        setReflections({
          priorities:  data.reflection_priorities  ?? '',
          proud:       data.reflection_proud       ?? '',
          distraction: data.reflection_distraction ?? '',
          tomorrow:    data.reflection_tomorrow    ?? '',
        })
        setMood(data.mood)
        setIsExisting(true)
      }
      setLoading(false)
    }
    load()
  }, [targetDate, router])

  const totalScore = Object.values(scores).reduce((s, v) => s + v, 0)

  async function handleSave() {
    setSaving(true)
    setToast(null)
    try {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: targetDate,
          scores,
          total_score: totalScore,
          reflection_priorities:  reflections.priorities  || null,
          reflection_proud:       reflections.proud       || null,
          reflection_distraction: reflections.distraction || null,
          reflection_tomorrow:    reflections.tomorrow    || null,
          mood,
        }),
      })
      if (!res.ok) throw new Error()
      setToast({ msg: 'Check-in saved!', ok: true })
      setTimeout(() => router.push(isToday ? '/dashboard' : '/history'), 1500)
    } catch {
      setToast({ msg: 'Error saving. Please try again.', ok: false })
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-[#8b949e] text-[13px]">Loading…</p>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-[#6e7681] text-[12px]">{displayDate}</p>
          <h1 className="text-[#e6edf3] text-lg font-medium mt-0.5">
            {isToday ? 'Daily check-in' : 'Edit past check-in'}
          </h1>
        </div>
        <div className="bg-[#1c2d1e] border border-[#238636] rounded-[6px] px-3 py-1.5 text-[12px]">
          <span className="text-[#6e7681]">Score so far: </span>
          <span className="text-[#4ade80] font-medium">{totalScore}/30</span>
        </div>
      </div>

      {isExisting && isToday && (
        <div className="bg-[#1a2633] border border-[#2563ab] rounded-[6px] px-4 py-2.5 mb-4 text-[#60a5fa] text-[12px]">
          Already checked in today — editing
        </div>
      )}

      {!isToday && (
        <div className="bg-[#2d2a1a] border border-[#9e6a03] rounded-[6px] px-4 py-2.5 mb-4 text-[#f0b429] text-[12px]">
          Editing check-in for {displayDate}
          {!isExisting && ' — no entry exists yet for this day'}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <HabitScorer scores={scores} onChange={(k, v) => setScores(p => ({ ...p, [k]: v }))} />
        <div className="space-y-4">
          <ReflectionForm values={reflections} onChange={(k, v) => setReflections(p => ({ ...p, [k]: v }))} />
          <MoodSelector value={mood} onChange={setMood} />
        </div>
      </div>

      <div className="mt-6">
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-[#238636] hover:bg-[#2ea043] text-[#e6edf3] text-[13px] font-medium py-3 rounded-[8px] transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Saving…
            </>
          ) : isExisting ? 'Update check-in' : 'Save check-in'}
        </button>
      </div>

      {toast && (
        <div className={[
          'fixed bottom-6 right-6 px-4 py-3 rounded-[8px] text-[13px] border shadow-lg',
          toast.ok ? 'bg-[#1c2d1e] border-[#238636] text-[#4ade80]' : 'bg-[#2d1a1a] border-[#8b3030] text-[#f85149]',
        ].join(' ')}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}

export default function CheckinPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><p className="text-[#8b949e] text-[13px]">Loading…</p></div>}>
      <CheckinContent />
    </Suspense>
  )
}
