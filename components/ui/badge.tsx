import clsx from 'clsx'
import { ReactNode } from 'react'

type Variant = 'green' | 'amber' | 'red' | 'blue' | 'purple' | 'muted'

const variants: Record<Variant, string> = {
  green:  'bg-[#1c2d1e] border-[#238636] text-[#4ade80]',
  amber:  'bg-[#2d2a1a] border-[#9e6a03] text-[#f0b429]',
  red:    'bg-[#2d1a1a] border-[#8b3030] text-[#f85149]',
  blue:   'bg-[#1a2633] border-[#2563ab] text-[#60a5fa]',
  purple: 'bg-[#1c1a33] border-[#6d5fad] text-[#a78bfa]',
  muted:  'bg-[#21262d] border-[#30363d] text-[#8b949e]',
}

type Props = { children: ReactNode; variant?: Variant; className?: string }

export default function Badge({ children, variant = 'muted', className }: Props) {
  return (
    <span className={clsx('inline-flex items-center border rounded-[6px] px-2 py-0.5 text-[11px] font-medium', variants[variant], className)}>
      {children}
    </span>
  )
}
