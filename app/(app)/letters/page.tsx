'use client'

import { useState, useEffect, useRef } from 'react'
import { format, startOfMonth, endOfMonth, differenceInDays, parseISO } from 'date-fns'
import { createClient } from '@/lib/supabase'
import { MonthlyLetter } from '@/types'
import clsx from 'clsx'

export default function LettersPage() {
  const [letters, setLetters] = useState<MonthlyLetter[]>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [generatingId, setGeneratingId] = useState<string | null>(null)
  const [streamText, setStreamText] = useState('')
  const [loading, setLoading] = useState(true)
  const streamRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null)
  const supabase = createClient()

  const now = new Date()
  const currentMonthStart = startOfMonth(now)
  const currentMonthEnd = endOfMonth(now)
  const daysLeft = differenceInDays(currentMonthEnd, now)
  const currentMonthStartStr = format(currentMonthStart, 'yyyy-MM-dd')
  const currentMonthLabel = format(currentMonthStart, 'MMMM yyyy')

  useEffect(() => {
    async function load() {
      setLoading(true)
      const { data } = await supabase
        .from('monthly_letters').select('*').order('month_start', { ascending: false })
      setLetters((data as MonthlyLetter[]) ?? [])
      setLoading(false)
    }
    load()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const currentLetter = letters.find(l => l.month_start === currentMonthStartStr)

  async function handleGenerate(letter: MonthlyLetter | null) {
    const monthStart = letter?.month_start ?? currentMonthStartStr
    const monthLabel = letter?.month_label ?? currentMonthLabel
    const genId = monthStart

    if (streamRef.current) streamRef.current.cancel()
    setGeneratingId(genId)
    setStreamText('')
    if (letter) setExpandedId(letter.id)

    const ms = monthStart
    const me = format(endOfMonth(parseISO(monthStart)), 'yyyy-MM-dd')

    const [{ data: checkins }, { data: sessions }, { data: goals }, { data: weeklyReviews }] = await Promise.all([
      supabase.from('daily_checkins').select('*').gte('date', ms).lte('date', me),
      supabase.from('study_sessions').select('subject,duration_seconds,date,notes,understanding_rating').gte('date', ms).lte('date', me),
      supabase.from('goals').select('title,progress,status,milestones'),
      supabase.from('weekly_reviews').select('*').gte('week_start', ms).lte('week_start', me),
    ])

    const res = await fetch('/api/ai/monthly-letter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ monthStart: ms, monthLabel, checkins, sessions, goals, weeklyReviews }),
    })

    const reader = res.body?.getReader()
    if (!reader) { setGeneratingId(null); return }
    streamRef.current = reader
    const dec = new TextDecoder()
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      setStreamText(prev => prev + dec.decode(value))
    }

    // Refresh letters list
    const { data: updated } = await supabase
      .from('monthly_letters').select('*').order('month_start', { ascending: false })
    setLetters((updated as MonthlyLetter[]) ?? [])
    setStreamText('')
    setGeneratingId(null)
  }

  function getPreview(text: string): string {
    const sentences = text.match(/[^.!?]+[.!?]+/g) ?? []
    return sentences.slice(0, 3).join(' ')
  }

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[#e6edf3] text-[14px] font-medium">Letters from your past self</h1>
          <p className="text-[#6e7681] text-[11px] mt-0.5">{letters.filter(l => l.letter_text).length} letters written</p>
        </div>
      </div>

      {/* Current month pending banner */}
      {!currentLetter?.letter_text && (
        <div className="bg-[#1c1a33] border border-[#6d5fad] rounded-[8px] p-4 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[#a78bfa] text-[13px] font-medium">{currentMonthLabel} letter</p>
              <p className="text-[#6d5fad] text-[12px] mt-0.5">
                Generating in {daysLeft} day{daysLeft !== 1 ? 's' : ''}. Complete your daily check-ins to give the AI more to write about.
              </p>
              <p className="text-[#484f58] text-[11px] mt-1">Countdown: {daysLeft} days until month end</p>
            </div>
            <button onClick={() => handleGenerate(currentLetter ?? null)}
              disabled={generatingId === currentMonthStartStr}
              className="shrink-0 bg-[#6d5fad] hover:bg-[#7c6fbd] disabled:opacity-50 text-[#e6edf3] text-[12px] px-3 py-1.5 rounded-[6px] transition-colors">
              {generatingId === currentMonthStartStr ? 'Generating...' : 'Generate now'}
            </button>
          </div>
          {generatingId === currentMonthStartStr && streamText && (
            <p className="text-[#c4b5fd] text-[12px] leading-relaxed italic border-t border-[#6d5fad] pt-3">{streamText}</p>
          )}
        </div>
      )}

      {loading ? (
        <div className="text-center py-16 text-[#484f58] text-[13px]">Loading...</div>
      ) : letters.length === 0 ? (
        <div className="text-center py-16 text-[#484f58] text-[13px]">No letters yet. Generate your first when the month ends.</div>
      ) : (
        <div className="space-y-3">
          {letters.map(letter => {
            const isExpanded = expandedId === letter.id
            const hasLetter = !!letter.letter_text
            const isGenerating = generatingId === letter.month_start

            return (
              <div key={letter.id} className="bg-[#161b22] border border-[#30363d] rounded-[8px] overflow-hidden">
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-[#e6edf3] text-[13px] font-medium">{letter.month_label}</h3>
                        <span className={clsx('text-[10px] px-1.5 py-0.5 rounded-[3px] border',
                          hasLetter ? 'bg-[#1c2d1e] border-[#238636] text-[#4ade80]' : 'bg-[#21262d] border-[#30363d] text-[#6e7681]',
                        )}>
                          {hasLetter ? 'Completed' : 'In progress'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 flex-wrap">
                        {letter.avg_daily_score !== null && (
                          <span className="text-[#6e7681] text-[11px]">avg {Number(letter.avg_daily_score).toFixed(1)}/30</span>
                        )}
                        {letter.total_study_hours !== null && (
                          <span className="text-[#6e7681] text-[11px]">{Number(letter.total_study_hours).toFixed(0)}h study</span>
                        )}
                        {letter.best_week_score !== null && (
                          <span className="text-[#6e7681] text-[11px]">best week {letter.best_week_score}/45</span>
                        )}
                        {letter.growth_score !== null && (
                          <span className="text-[#6e7681] text-[11px]">growth {letter.growth_score}/100</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {hasLetter && (
                        <button onClick={() => setExpandedId(isExpanded ? null : letter.id)}
                          className="text-[#6e7681] hover:text-[#8b949e] text-[12px] transition-colors">
                          {isExpanded ? 'Collapse' : 'Read full letter'}
                        </button>
                      )}
                      <button onClick={() => handleGenerate(letter)}
                        disabled={!!generatingId}
                        className="text-[#6d5fad] hover:text-[#a78bfa] text-[12px] transition-colors disabled:opacity-50">
                        {isGenerating ? 'Generating...' : hasLetter ? 'Regenerate' : 'Generate'}
                      </button>
                    </div>
                  </div>

                  {hasLetter && !isExpanded && (
                    <p className="text-[#8b949e] text-[12px] italic leading-relaxed mt-3">
                      {getPreview(letter.letter_text!)}
                    </p>
                  )}

                  {isGenerating && streamText && (
                    <p className="text-[#c4b5fd] text-[12px] leading-relaxed italic mt-3">{streamText}</p>
                  )}
                </div>

                {isExpanded && hasLetter && (
                  <div className="border-t border-[#21262d] px-4 py-4">
                    <p className="text-[#8b949e] text-[12px] leading-relaxed whitespace-pre-wrap italic">
                      {letter.letter_text}
                    </p>
                    {letter.generated_at && (
                      <p className="text-[#484f58] text-[11px] mt-3">
                        Generated {format(parseISO(letter.generated_at), 'MMM d, yyyy')}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
