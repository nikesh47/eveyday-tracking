import { createServerSupabaseClient } from '@/lib/supabase-server'
import { NextResponse } from 'next/server'
import { format } from 'date-fns'

export async function POST(request: Request) {
  try {
    const supabase = createServerSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const { subject, resource_id, started_at, ended_at, duration_seconds,
            distraction_count, focus_score, notes, understanding_rating, mode } = body

    const date = format(new Date(started_at), 'yyyy-MM-dd')

    const { data, error } = await supabase
      .from('study_sessions')
      .insert({
        user_id: session.user.id,
        date,
        subject,
        resource_id: resource_id ?? null,
        started_at,
        ended_at: ended_at ?? null,
        duration_seconds: duration_seconds ?? null,
        distraction_count: distraction_count ?? 0,
        focus_score: focus_score ?? null,
        notes: notes ?? null,
        understanding_rating: understanding_rating ?? null,
        mode: mode ?? 'pomodoro',
      })
      .select()
      .single()

    if (error) throw error

    // Update resource hours if linked
    if (resource_id && duration_seconds) {
      const hours = duration_seconds / 3600
      await supabase.rpc('increment_resource_hours', {
        p_resource_id: resource_id,
        p_hours: hours,
      }).then(() => {}) // Non-blocking, ignore error if RPC not set up
    }

    return NextResponse.json({ success: true, session: data })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = createServerSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { id } = await request.json()
    const { error } = await supabase
      .from('study_sessions').delete().eq('id', id).eq('user_id', session.user.id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
