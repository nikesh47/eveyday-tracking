'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { SUBJECTS, StudySubject } from '@/types'
import clsx from 'clsx'

const TYPES = ['course', 'book', 'paper', 'video', 'other'] as const

type Props = {
  onSave: (data: {
    title: string; type: string; url: string; total_units: number | null;
    unit_label: string; linked_subject: StudySubject | null; notes: string
  }) => void
  onClose: () => void
}

export default function ResourceForm({ onSave, onClose }: Props) {
  const [title, setTitle] = useState('')
  const [type, setType] = useState<typeof TYPES[number]>('course')
  const [url, setUrl] = useState('')
  const [totalUnits, setTotalUnits] = useState('')
  const [unitLabel, setUnitLabel] = useState('chapter')
  const [subject, setSubject] = useState<StudySubject | null>(null)
  const [notes, setNotes] = useState('')

  function handleSave() {
    if (!title.trim()) return
    onSave({
      title: title.trim(), type, url: url.trim(),
      total_units: totalUnits ? parseInt(totalUnits) : null,
      unit_label: unitLabel, linked_subject: subject, notes: notes.trim(),
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="bg-[#161b22] border border-[#30363d] rounded-[12px] w-full max-w-md p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[#e6edf3] text-[13px] font-medium">Add resource</h2>
          <button onClick={onClose} className="text-[#6e7681] hover:text-[#8b949e]"><X size={16} /></button>
        </div>

        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title *"
          className="w-full bg-[#0d1117] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[13px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58]" />

        <div className="flex gap-1.5 flex-wrap">
          {TYPES.map(t => (
            <button key={t} onClick={() => setType(t)}
              className={clsx('px-3 py-1.5 rounded-[6px] text-[12px] border capitalize transition-colors',
                type === t ? 'bg-[#1c2d1e] border-[#238636] text-[#4ade80]' : 'border-[#30363d] text-[#6e7681] hover:border-[#484f58]')}>
              {t}
            </button>
          ))}
        </div>

        <input value={url} onChange={e => setUrl(e.target.value)} placeholder="URL (optional)"
          className="w-full bg-[#0d1117] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[13px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58]" />

        <div className="grid grid-cols-2 gap-3">
          <input value={totalUnits} onChange={e => setTotalUnits(e.target.value)} placeholder="Total units (optional)" type="number"
            className="bg-[#0d1117] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[13px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58]" />
          <input value={unitLabel} onChange={e => setUnitLabel(e.target.value)} placeholder="Unit label"
            className="bg-[#0d1117] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[13px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58]" />
        </div>

        <select value={subject ?? ''} onChange={e => setSubject(e.target.value as StudySubject || null)}
          className="w-full bg-[#0d1117] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[13px] outline-none focus:border-[#4ade80] transition-colors">
          <option value="">No subject linked</option>
          {SUBJECTS.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>

        <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notes (optional)" rows={2}
          className="w-full bg-[#0d1117] border border-[#30363d] rounded-[6px] px-3 py-2 text-[#e6edf3] text-[13px] outline-none focus:border-[#4ade80] transition-colors placeholder:text-[#484f58] resize-none" />

        <div className="flex gap-2 pt-1">
          <button onClick={handleSave} className="flex-1 bg-[#238636] hover:bg-[#2ea043] text-[#e6edf3] text-[13px] font-medium py-2 rounded-[6px] transition-colors">Add resource</button>
          <button onClick={onClose} className="px-4 text-[#8b949e] text-[13px] border border-[#30363d] rounded-[6px] hover:border-[#484f58] transition-colors">Cancel</button>
        </div>
      </div>
    </div>
  )
}
