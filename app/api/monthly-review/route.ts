import { createServerSupabaseClient } from '@/lib/supabase-server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const supabase = createServerSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { searchParams } = new URL(request.url)
    const monthStart = searchParams.get('month_start')
    if (!monthStart) return NextResponse.json({ review: null })
    const { data, error } = await supabase
      .from('monthly_letters').select('*')
      .eq('user_id', session.user.id).eq('month_start', monthStart).maybeSingle()
    if (error) throw error
    return NextResponse.json({ review: data })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = createServerSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const body = await request.json()
    const { data, error } = await supabase
      .from('monthly_letters')
      .upsert({ ...body, user_id: session.user.id }, { onConflict: 'user_id,month_start' })
      .select().single()
    if (error) throw error
    return NextResponse.json({ review: data })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
