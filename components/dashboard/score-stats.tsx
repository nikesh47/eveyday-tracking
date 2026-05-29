import StatCard from '@/components/ui/stat-card'

type Props = {
  todayScore: number | null
  weekScore: number
  monthScore: number
  deepWorkHours: number
}

function qualityLabel(score: number | null): string {
  if (score === null) return '—'
  if (score >= 27) return 'Excellent'
  if (score >= 22) return 'Good'
  if (score >= 16) return 'Average'
  return 'Poor'
}

function scoreAccent(score: number | null): 'green' | 'amber' | 'red' | 'blue' {
  if (score === null) return 'blue'
  if (score >= 27) return 'green'
  if (score >= 22) return 'blue'
  if (score >= 16) return 'amber'
  return 'red'
}

export default function ScoreStats({ todayScore, weekScore, monthScore, deepWorkHours }: Props) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      <StatCard
        label="Today's score"
        value={todayScore !== null ? `${todayScore}/30` : '—/30'}
        sub={qualityLabel(todayScore)}
        accent={scoreAccent(todayScore)}
      />
      <StatCard
        label="Week score"
        value={`${weekScore}/45`}
        sub="Focus score"
        accent={weekScore >= 36 ? 'green' : weekScore >= 27 ? 'amber' : 'red'}
      />
      <StatCard
        label="Month score"
        value={`${monthScore}/100`}
        sub="Avg daily %"
        accent={monthScore >= 80 ? 'green' : monthScore >= 60 ? 'amber' : 'red'}
      />
      <StatCard
        label="Deep work"
        value={`${deepWorkHours.toFixed(1)}h`}
        sub="This week"
        accent="blue"
      />
    </div>
  )
}
