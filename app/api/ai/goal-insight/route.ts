import { createServerSupabaseClient } from '@/lib/supabase-server'
import { flashModel } from '@/lib/gemini'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = createServerSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { goals } = await request.json()

    if (!goals || goals.length === 0) {
      const encoder = new TextEncoder()
      const stream = new ReadableStream({
        start(c) { c.enqueue(encoder.encode('Add your 6-month goals to unlock AI coaching.')); c.close() },
      })
      return new Response(stream, { headers: { 'Content-Type': 'text/plain' } })
    }

    const prompt = `Analyze these 6-month goals and give a 2-3 sentence insight.
Identify the most at-risk goal based on progress %, status, and milestones.
Suggest one specific action this week to get back on track.

Goals: ${JSON.stringify(goals)}
Current date: ${new Date().toISOString()}`

    const result = await flashModel.generateContentStream(prompt)
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(c) {
        for await (const chunk of result.stream) {
          const t = chunk.text()
          if (t) c.enqueue(encoder.encode(t))
        }
        c.close()
      },
    })
    return new Response(stream, { headers: { 'Content-Type': 'text/plain' } })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
