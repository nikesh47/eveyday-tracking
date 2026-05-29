import { createServerSupabaseClient } from '@/lib/supabase-server'
import { flashModel } from '@/lib/gemini'
import { NextResponse } from 'next/server'
import { format, subDays } from 'date-fns'
import { HabitScores, HABITS } from '@/types'

export async function POST() {
  try {
    const supabase = createServerSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const since = format(subDays(new Date(), 29), 'yyyy-MM-dd')
    const { data: checkins } = await supabase
      .from('daily_checkins')
      .select('date, scores, total_score')
      .eq('user_id', session.user.id)
      .gte('date', since)
      .order('date', { ascending: false })

    if (!checkins || checkins.length < 3) {
      const encoder = new TextEncoder()
      const stream = new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode('Not enough data yet — keep logging daily check-ins to unlock AI insights.'))
          controller.close()
        },
      })
      return new Response(stream, { headers: { 'Content-Type': 'text/plain' } })
    }

    // Compute consistency per habit
    const consistency: Record<string, number> = {}
    for (const habit of HABITS) {
      const scored = checkins.filter(c => ((c.scores as HabitScores)[habit.key] ?? 0) >= 2).length
      consistency[habit.label] = Math.round((scored / checkins.length) * 100)
    }

    const prompt = `You are an AI coach analyzing a user's self-improvement data.

Last ${checkins.length} days of habit data (total scores out of 30):
${checkins.map(c => `${c.date}: ${c.total_score}/30`).join('\n')}

Habit consistency (% of days scoring ≥ 2):
${Object.entries(consistency).map(([k, v]) => `${k}: ${v}%`).join('\n')}

In 2-3 sentences, give a specific, actionable insight. Name their actual strongest habit and their actual weakest habit. Suggest one concrete change they can make tomorrow. Be direct, not generic. No fluff.`

    const result = await flashModel.generateContentStream(prompt)

    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        for await (const chunk of result.stream) {
          const text = chunk.text()
          if (text) controller.enqueue(encoder.encode(text))
        }
        controller.close()
      },
    })

    return new Response(stream, { headers: { 'Content-Type': 'text/plain' } })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
