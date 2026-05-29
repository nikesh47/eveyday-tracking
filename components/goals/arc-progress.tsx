'use client'

type Props = { value: number; color?: string; size?: number }

export default function ArcProgress({ value, color = '#4ade80', size = 80 }: Props) {
  const r = size * 0.38
  const c = size / 2
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - Math.min(100, Math.max(0, value)) / 100)
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={c} cy={c} r={r} fill="none" stroke="#21262d" strokeWidth={5} />
      <circle cx={c} cy={c} r={r} fill="none" stroke={color} strokeWidth={5}
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
        transform={`rotate(-90 ${c} ${c})`} style={{ transition: 'stroke-dashoffset 0.4s ease' }} />
      <text x={c} y={c} textAnchor="middle" dominantBaseline="middle"
        fill="#e6edf3" fontSize={size * 0.18} fontFamily="inherit">
        {value}%
      </text>
    </svg>
  )
}
