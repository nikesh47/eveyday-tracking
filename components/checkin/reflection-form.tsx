'use client'

export type Reflections = {
  priorities: string
  proud: string
  distraction: string
  tomorrow: string
}

type Props = {
  values: Reflections
  onChange: (key: keyof Reflections, value: string) => void
}

const FIELDS: { key: keyof Reflections; label: string; placeholder: string }[] = [
  { key: 'priorities',  label: 'What were your top 3 priorities today?',           placeholder: '1.\n2.\n3.' },
  { key: 'proud',       label: "What did you complete that you're proud of?",      placeholder: 'Something you actually finished or pushed through…' },
  { key: 'distraction', label: 'What was your biggest distraction or time waste?', placeholder: 'Be honest…' },
  { key: 'tomorrow',    label: 'What will you do better tomorrow?',                placeholder: 'One concrete thing…' },
]

export default function ReflectionForm({ values, onChange }: Props) {
  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4 space-y-4">
      <h2 className="text-[#e6edf3] text-[13px] font-medium">End-of-day reflection</h2>
      {FIELDS.map(f => (
        <div key={f.key}>
          <label className="block text-[#8b949e] text-[12px] mb-1.5">{f.label}</label>
          <textarea
            value={values[f.key]}
            onChange={e => onChange(f.key, e.target.value)}
            placeholder={f.placeholder}
            rows={3}
            className="w-full bg-[#21262d] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[13px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58] resize-none"
          />
        </div>
      ))}
    </div>
  )
}
