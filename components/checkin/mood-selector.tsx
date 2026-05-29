'use client'

import clsx from 'clsx'

const MOODS = [
  { value: 1, emoji: '😞', label: 'Very Bad' },
  { value: 2, emoji: '😕', label: 'Bad' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '😊', label: 'Good' },
  { value: 5, emoji: '😄', label: 'Great' },
]

type Props = { value: number | null; onChange: (mood: number) => void }

export default function MoodSelector({ value, onChange }: Props) {
  const selected = MOODS.find(m => m.value === value)
  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4">
      <h2 className="text-[#e6edf3] text-[13px] font-medium mb-3">How are you feeling?</h2>
      <div className="flex gap-2">
        {MOODS.map(m => (
          <button
            key={m.value}
            onClick={() => onChange(m.value)}
            className={clsx(
              'flex-1 py-2.5 rounded-[6px] text-xl transition-colors border',
              value === m.value
                ? 'bg-[#1c2d1e] border-[#238636]'
                : 'bg-[#0d1117] border-[#30363d] hover:border-[#484f58]'
            )}
          >
            {m.emoji}
          </button>
        ))}
      </div>
      {selected && (
        <p className="text-center text-[#8b949e] text-[12px] mt-2">{selected.label}</p>
      )}
    </div>
  )
}
