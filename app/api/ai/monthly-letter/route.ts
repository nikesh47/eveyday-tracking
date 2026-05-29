import { createServerSupabaseClient } from '@/lib/supabase-server'
import { proModel } from '@/lib/gemini'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization')
    const isCron = process.env.CRON_SECRET && authHeader === `Bearer ${process.env.CRON_SECRET}`

    const supabase = createServerSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!isCron && !session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const { monthStart, monthLabel, checkins, sessions, goals, weeklyReviews } = body

    if (!checkins || checkins.length === 0) {
      const encoder = new TextEncoder()
      const stream = new ReadableStream({
        start(c) { c.enqueue(encoder.encode('Complete more daily check-ins this month to generate your personal letter.')); c.close() },
      })
      return new Response(stream, { headers: { 'Content-Type': 'text/plain' } })
    }

    const prompt = `You are writing a personal monthly letter to someone who has been tracking their self-improvement for the past month.

Month: ${monthLabel}
Daily check-ins: ${JSON.stringify(checkins)}
Study sessions: ${JSON.stringify(sessions)}
Goal progress: ${JSON.stringify(goals)}
Weekly reviews: ${JSON.stringify(weeklyReviews)}

Write a personal letter in second person ("You...") that is:
- 3-4 paragraphs long
- Honest about both wins and struggles
- Specific — mention actual best day score, actual worst day, what they studied, how many gym sessions, real numbers
- Emotionally resonant but not sappy
- Ends with one motivating thought about the month ahead
- Written as if from a wise, caring coach who has watched their entire month

Do NOT use generic phrases like "you should be proud." Be specific.`

    const result = await proModel.generateContentStream(prompt)
    const encoder = new TextEncoder()

    let fullText = ''
    const stream = new ReadableStream({
      async start(c) {
        for await (const chunk of result.stream) {
          const t = chunk.text()
          if (t) {
            fullText += t
            c.enqueue(encoder.encode(t))
          }
        }
        // Save to monthly_letters table if session exists
        if (session && monthStart) {
          await supabase.from('monthly_letters').upsert({
            user_id: session.user.id,
            month_start: monthStart,
            month_label: monthLabel,
            letter_text: fullText,
            generated_at: new Date().toISOString(),
          }, { onConflict: 'user_id,month_start' })
        }
        c.close()
      },
    })
    return new Response(stream, { headers: { 'Content-Type': 'text/plain' } })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
