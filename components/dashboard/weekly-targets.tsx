import ProgressBar from '@/components/ui/progress-bar'

type Target = {
  label: string
  actual: number
  min: number
  max: number
  unit: string
}

type Props = { targets: Target[] }

function targetColor(actual: number, min: number): 'green' | 'amber' | 'red' {
  if (actual >= min) return 'green'
  if (actual >= min * 0.7) return 'amber'
  return 'red'
}

function targetTextColor(color: 'green' | 'amber' | 'red'): string {
  return color === 'green' ? 'text-[#4ade80]' : color === 'amber' ? 'text-[#f0b429]' : 'text-[#f85149]'
}

export default function WeeklyTargets({ targets }: Props) {
  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4">
      <h2 className="text-[#e6edf3] text-[13px] font-medium mb-4">Weekly targets</h2>
      <div className="space-y-3">
        {targets.map(t => {
          const color = targetColor(t.actual, t.min)
          return (
            <div key={t.label}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[#8b949e] text-[12px]">{t.label}</span>
                <div className="flex items-center gap-1.5">
                  <span className={`text-[12px] font-medium ${targetTextColor(color)}`}>
                    {t.actual}{t.unit}
                  </span>
                  <span className="text-[#484f58] text-[11px]">/ {t.min}–{t.max}{t.unit}</span>
                </div>
              </div>
              <ProgressBar value={t.actual} max={t.max} color={color} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
