import { createServerSupabaseClient } from '@/lib/supabase-server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = createServerSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const {
      date, scores, total_score,
      reflection_priorities, reflection_proud,
      reflection_distraction, reflection_tomorrow,
      mood,
    } = await request.json()

    const { data, error } = await supabase
      .from('daily_checkins')
      .upsert({
        user_id: session.user.id,
        date,
        scores,
        total_score,
        reflection_priorities,
        reflection_proud,
        reflection_distraction,
        reflection_tomorrow,
        mood,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,date' })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ success: true, checkin: data })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
