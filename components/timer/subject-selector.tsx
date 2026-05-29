'use client'

import clsx from 'clsx'
import { SUBJECTS, StudySubject } from '@/types'

type Props = { value: StudySubject | null; onChange: (s: StudySubject) => void }

export default function SubjectSelector({ value, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {SUBJECTS.map(s => (
        <button
          key={s.key}
          onClick={() => onChange(s.key)}
          className={clsx(
            'px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors border',
            value === s.key
              ? 'text-[#e6edf3] border-transparent'
              : 'text-[#8b949e] bg-transparent border-[#30363d] hover:border-[#484f58]'
          )}
          style={value === s.key ? { backgroundColor: s.color, borderColor: s.color } : {}}
        >
          {s.label}
        </button>
      ))}
    </div>
  )
}
