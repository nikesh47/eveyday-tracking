import clsx from 'clsx'
import { ReactNode } from 'react'

type Props = {
  label: string
  value: ReactNode
  sub?: string
  accent?: 'green' | 'amber' | 'red' | 'blue' | 'purple'
}

const accents: Record<string, string> = {
  green:  'text-[#4ade80]',
  amber:  'text-[#f0b429]',
  red:    'text-[#f85149]',
  blue:   'text-[#60a5fa]',
  purple: 'text-[#a78bfa]',
}

export default function StatCard({ label, value, sub, accent = 'green' }: Props) {
  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4">
      <p className="text-[#6e7681] text-[11px] uppercase tracking-wider mb-2">{label}</p>
      <p className={clsx('text-2xl font-medium', accents[accent])}>{value}</p>
      {sub && <p className="text-[#8b949e] text-[11px] mt-1">{sub}</p>}
    </div>
  )
}
