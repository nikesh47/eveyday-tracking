'use client'

const SIZE = 160
const RADIUS = 62
const CENTER = SIZE / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

type Props = {
  progress: number
  timeDisplay: string
  subDisplay?: string
  color?: string
}

export default function RingTimer({ progress, timeDisplay, subDisplay, color = '#4ade80' }: Props) {
  const dashOffset = CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, progress)))
  return (
    <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
      <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" stroke="#21262d" strokeWidth={6} />
      <circle
        cx={CENTER} cy={CENTER} r={RADIUS}
        fill="none" stroke={color} strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={dashOffset}
        transform={`rotate(-90 ${CENTER} ${CENTER})`}
        style={{ transition: 'stroke-dashoffset 0.9s linear' }}
      />
      <text x={CENTER} y={CENTER - 8} textAnchor="middle" dominantBaseline="middle"
        fill="#e6edf3" fontSize="22" fontFamily="inherit">
        {timeDisplay}
      </text>
      {subDisplay && (
        <text x={CENTER} y={CENTER + 16} textAnchor="middle"
          fill="#6e7681" fontSize="11" fontFamily="inherit">
          {subDisplay}
        </text>
      )}
    </svg>
  )
}
