'use client'

import { useState, useEffect } from 'react'

export default function DailyQuote() {
  const [quote, setQuote] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10)
    const cached = localStorage.getItem('daily_quote')
    if (cached) {
      try {
        const { date, quote } = JSON.parse(cached)
        if (date === today) {
          setQuote(quote)
          setLoading(false)
          return
        }
      } catch {}
    }

    fetch('/api/ai/daily-quote')
      .then(r => r.json())
      .then(d => {
        if (d.quote) {
          setQuote(d.quote)
          localStorage.setItem('daily_quote', JSON.stringify({ date: today, quote: d.quote }))
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="border-l-2 border-[#21262d] pl-4 py-0.5 animate-pulse">
        <div className="h-3 bg-[#21262d] rounded w-2/3 mb-2" />
        <div className="h-2.5 bg-[#21262d] rounded w-1/4" />
      </div>
    )
  }

  if (!quote) return null

  // Parse "quote text" — Author from the AI response
  const match = quote.match(/^[""](.+)[""][""]\s*[—–-]\s*(.+)$/) ??
                quote.match(/^[""](.+)[""]\s*[—–-]\s*(.+)$/) ??
                quote.match(/^"(.+)"\s*[—–-]\s*(.+)$/)

  const text   = match ? match[1] : quote.replace(/^[""]|[""]$/g, '').split(/\s*[—–-]\s*/)[0]
  const author = match ? match[2] : quote.split(/\s*[—–-]\s*/)[1] ?? ''

  return (
    <div className="border-l-2 border-[#30363d] pl-4 py-0.5">
      <p className="text-[#6e7681] text-[12px] leading-relaxed italic">&ldquo;{text.trim()}&rdquo;</p>
      {author && <p className="text-[#484f58] text-[11px] mt-1">— {author.trim()}</p>}
    </div>
  )
}
