import clsx from 'clsx'

type Props = {
  value: number
  max?: number
  className?: string
  color?: 'green' | 'amber' | 'red' | 'blue'
}

const colors = {
  green: 'bg-[#4ade80]',
  amber: 'bg-[#f0b429]',
  red:   'bg-[#f85149]',
  blue:  'bg-[#60a5fa]',
}

export default function ProgressBar({ value, max = 100, className, color = 'green' }: Props) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div className={clsx('w-full bg-[#21262d] rounded-full h-1.5', className)}>
      <div
        className={clsx('h-full rounded-full transition-all', colors[color])}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
