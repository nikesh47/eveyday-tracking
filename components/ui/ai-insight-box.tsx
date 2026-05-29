'use client'

import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'

type Props = {
  endpoint: string
  body?: Record<string, unknown>
}

export default function AiInsightBox({ endpoint, body }: Props) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function fetchInsight() {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body ?? {}),
        })

        if (!res.ok) throw new Error()
        if (!res.body) throw new Error()

        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let result = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done || cancelled) break
          result += decoder.decode(value, { stream: true })
          setText(result)
        }
      } catch {
        if (!cancelled) setError(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchInsight()
    return () => { cancelled = true }
  }, [endpoint, body])

  return (
    <div className="bg-[#1c1a33] border border-[#6d5fad] rounded-[8px] p-4">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles size={13} className="text-[#a78bfa]" />
        <span className="text-[#a78bfa] text-[11px] font-medium uppercase tracking-wider">AI insight</span>
      </div>
      {loading && !text && (
        <p className="text-[#6d5fad] text-[13px] animate-pulse">Analyzing your patterns…</p>
      )}
      {error && !text && (
        <p className="text-[#6e7681] text-[13px]">Unable to load insight right now.</p>
      )}
      {text && (
        <p className="text-[#a78bfa] text-[13px] leading-relaxed">{text}</p>
      )}
    </div>
  )
}
