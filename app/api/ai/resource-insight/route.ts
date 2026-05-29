import { createServerSupabaseClient } from '@/lib/supabase-server'
import { flashModel } from '@/lib/gemini'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = createServerSupabaseClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { resources } = await request.json()
    if (!resources || resources.length === 0) {
      const encoder = new TextEncoder()
      const stream = new ReadableStream({
        start(c) { c.enqueue(encoder.encode('Add resources to your library to get AI learning insights.')); c.close() },
      })
      return new Response(stream, { headers: { 'Content-Type': 'text/plain' } })
    }

    const prompt = `Analyze this person's resource usage and give a 2-3 sentence insight.
Focus on: which resource is giving best ROI (hours vs understanding rating),
which resource they are neglecting, one specific recommendation.

Resources with hours: ${JSON.stringify(resources)}`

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
