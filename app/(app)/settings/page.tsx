'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { HABITS } from '@/types'
import clsx from 'clsx'

type Profile = {
  id: string
  name: string
  start_date: string
  goal_statement: string | null
}

type PomoSettings = {
  focusDuration: number
  breakDuration: number
  longBreakAfter: number
}

const DEFAULT_POMO: PomoSettings = { focusDuration: 25, breakDuration: 5, longBreakAfter: 4 }

function loadPomoSettings(): PomoSettings {
  if (typeof window === 'undefined') return DEFAULT_POMO
  try {
    const raw = localStorage.getItem('pomo_settings')
    return raw ? JSON.parse(raw) : DEFAULT_POMO
  } catch {
    return DEFAULT_POMO
  }
}

export default function SettingsPage() {
  const router = useRouter()
  const supabase = createClient()

  const [profile, setProfile] = useState<Profile | null>(null)
  const [name, setName] = useState('')
  const [goalStatement, setGoalStatement] = useState('')
  const [email, setEmail] = useState('')
  const [pomo, setPomo] = useState<PomoSettings>(DEFAULT_POMO)
  const [loading, setLoading] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileToast, setProfileToast] = useState('')
  const [signingOut, setSigningOut] = useState(false)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const { data: { session } } = await supabase.auth.getSession()
      setEmail(session?.user.email ?? '')
      const res = await fetch('/api/profile')
      const { profile: p } = await res.json()
      if (p) {
        setProfile(p)
        setName(p.name)
        setGoalStatement(p.goal_statement ?? '')
      }
      setPomo(loadPomoSettings())
      setLoading(false)
    }
    load()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSaveProfile() {
    setSavingProfile(true)
    await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), goal_statement: goalStatement.trim() }),
    })
    setSavingProfile(false)
    setProfileToast('Saved!')
    setTimeout(() => setProfileToast(''), 2000)
  }

  function handleSavePomo(updated: PomoSettings) {
    setPomo(updated)
    localStorage.setItem('pomo_settings', JSON.stringify(updated))
  }

  async function handleExport() {
    setExporting(true)
    const [
      { data: checkins },
      { data: sessions },
      { data: goals },
      { data: resources },
      { data: weeklyReviews },
      { data: letters },
    ] = await Promise.all([
      supabase.from('daily_checkins').select('*').order('date', { ascending: false }),
      supabase.from('study_sessions').select('*').order('date', { ascending: false }),
      supabase.from('goals').select('*'),
      supabase.from('resources').select('*'),
      supabase.from('weekly_reviews').select('*').order('week_start', { ascending: false }),
      supabase.from('monthly_letters').select('*').order('month_start', { ascending: false }),
    ])
    const exportData = {
      exported_at: new Date().toISOString(),
      profile,
      checkins,
      study_sessions: sessions,
      goals,
      resources,
      weekly_reviews: weeklyReviews,
      monthly_letters: letters,
    }
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `transform-tracker-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setExporting(false)
  }

  async function handleSignOut() {
    setSigningOut(true)
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="p-6 space-y-5 max-w-2xl">
      <h1 className="text-[#e6edf3] text-[14px] font-medium">Settings</h1>

      {loading ? (
        <div className="text-center py-16 text-[#484f58] text-[13px]">Loading...</div>
      ) : (
        <>
          {/* Profile section */}
          <section className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4 space-y-3">
            <h2 className="text-[#8b949e] text-[11px] font-medium uppercase tracking-wider">Profile</h2>

            <div className="space-y-2">
              <div>
                <label className="text-[#6e7681] text-[11px] block mb-1">Name</label>
                <input value={name} onChange={e => setName(e.target.value)}
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[13px] outline-none focus:border-[#4ade80] transition-colors" />
              </div>

              {profile?.start_date && (
                <div>
                  <label className="text-[#6e7681] text-[11px] block mb-1">Start date (read-only)</label>
                  <input value={profile.start_date} readOnly
                    className="w-full bg-[#161b22] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#484f58] text-[13px] cursor-not-allowed" />
                </div>
              )}

              <div>
                <label className="text-[#6e7681] text-[11px] block mb-1">Goal statement</label>
                <textarea value={goalStatement} onChange={e => setGoalStatement(e.target.value)}
                  rows={3} placeholder="What are you working towards in the next 6 months?"
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[13px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58] resize-none leading-relaxed" />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button onClick={handleSaveProfile} disabled={savingProfile || !name.trim()}
                className="bg-[#238636] hover:bg-[#2ea043] disabled:opacity-50 text-[#e6edf3] text-[13px] font-medium px-4 py-2 rounded-[6px] transition-colors">
                {savingProfile ? 'Saving...' : 'Save profile'}
              </button>
              {profileToast && <span className="text-[#4ade80] text-[12px]">{profileToast}</span>}
            </div>
          </section>

          {/* Habits section */}
          <section className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4 space-y-3">
            <h2 className="text-[#8b949e] text-[11px] font-medium uppercase tracking-wider">Habits</h2>
            <p className="text-[#6e7681] text-[12px]">Default habits tracked in daily check-in:</p>
            <div className="space-y-1.5">
              {HABITS.map(h => (
                <div key={h.key as string} className="flex items-center justify-between">
                  <span className="text-[#8b949e] text-[12px]">{h.label}</span>
                  <span className="text-[#484f58] text-[11px]">max {h.maxScore}</span>
                </div>
              ))}
            </div>
            <p className="text-[#484f58] text-[11px]">Custom habit configuration coming soon.</p>
          </section>

          {/* Pomodoro defaults */}
          <section className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4 space-y-3">
            <h2 className="text-[#8b949e] text-[11px] font-medium uppercase tracking-wider">Pomodoro defaults</h2>

            {[
              { key: 'focusDuration', label: 'Default focus duration', options: [15, 25, 30, 45, 50], unit: 'min' },
              { key: 'breakDuration', label: 'Default break duration', options: [5, 10, 15], unit: 'min' },
              { key: 'longBreakAfter', label: 'Long break after', options: [2, 3, 4, 5, 6], unit: 'pomos' },
            ].map(({ key, label, options, unit }) => (
              <div key={key} className="flex items-center justify-between gap-4">
                <span className="text-[#8b949e] text-[12px]">{label}</span>
                <div className="flex items-center gap-1.5">
                  {options.map(opt => (
                    <button key={opt}
                      onClick={() => handleSavePomo({ ...pomo, [key]: opt })}
                      className={clsx(
                        'px-2 py-1 rounded-[4px] text-[11px] border transition-colors',
                        pomo[key as keyof PomoSettings] === opt
                          ? 'bg-[#1c2d1e] border-[#238636] text-[#4ade80]'
                          : 'border-[#30363d] text-[#6e7681] hover:border-[#484f58]',
                      )}>
                      {opt}{unit === 'min' ? 'm' : ''}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </section>

          {/* Export data */}
          <section className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4 space-y-3">
            <h2 className="text-[#8b949e] text-[11px] font-medium uppercase tracking-wider">Export data</h2>
            <p className="text-[#6e7681] text-[12px]">Download all your data as a JSON file including check-ins, sessions, goals, resources, reviews, and letters.</p>
            <button onClick={handleExport} disabled={exporting}
              className="bg-[#21262d] hover:bg-[#30363d] disabled:opacity-50 border border-[#30363d] text-[#8b949e] text-[13px] px-4 py-2 rounded-[6px] transition-colors">
              {exporting ? 'Exporting...' : 'Export all data as JSON'}
            </button>
          </section>

          {/* Account */}
          <section className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4 space-y-3">
            <h2 className="text-[#8b949e] text-[11px] font-medium uppercase tracking-wider">Account</h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#6e7681] text-[11px]">Signed in as</p>
                <p className="text-[#e6edf3] text-[13px]">{email}</p>
              </div>
              <button onClick={handleSignOut} disabled={signingOut}
                className="bg-[#2d1a1a] hover:bg-[#3d2020] border border-[#8b3030] disabled:opacity-50 text-[#f85149] text-[13px] px-4 py-2 rounded-[6px] transition-colors">
                {signingOut ? 'Signing out...' : 'Sign out'}
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
