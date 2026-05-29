import { createServerSupabaseClient } from '@/lib/supabase-server'
import { flashModel } from '@/lib/gemini'
import { NextResponse } from 'next/server'
import { format } from 'date-fns'

export async function GET() {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ quote: '"The secret of getting ahead is getting started." — Mark Twain' })
    }

    const supabase = createServerSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const today = format(new Date(), 'EEEE, MMMM d')

    const result = await flashModel.generateContent(
      `Generate a single powerful motivational quote for someone who is tracking their daily habits and working hard towards 6-month self-improvement goals. Today is ${today}.

Return ONLY this exact format, nothing else:
"[quote text]" — [Author Name]

Rules:
- About discipline, focus, consistency, hard work, or growth
- Under 20 words for the quote itself
- Use a real author if possible, otherwise "Anonymous"
- No extra text, explanation, or punctuation outside the format`
    )

    const text = result.response.text().trim()
    return NextResponse.json({ quote: text })
  } catch (err) {
    console.error('[daily-quote] error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
