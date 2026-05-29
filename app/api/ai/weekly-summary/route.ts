import { createServerSupabaseClient } from '@/lib/supabase-server'
import { flashModel } from '@/lib/gemini'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = createServerSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { weeklyData } = await request.json()

    const prompt = `You are writing a brief weekly summary for a self-improvement tracker.

This week's data:
${JSON.stringify(weeklyData)}

Write 1 short paragraph (4-5 sentences) summarizing the week honestly.
Mention what went well, what struggled, and one thing to focus on next week.
Be specific — use the actual numbers provided. Write in second person ("You...").`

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
