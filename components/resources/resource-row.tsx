'use client'

import { useState } from 'react'
import { Resource, SUBJECTS } from '@/types'
import { BookOpen, Video, FileText, Laptop, ChevronDown, ChevronUp, ExternalLink, Trash2 } from 'lucide-react'
import ProgressBar from '@/components/ui/progress-bar'
import clsx from 'clsx'

const TYPE_ICONS = { book: BookOpen, video: Video, paper: FileText, course: Laptop, other: FileText }
const TYPE_COLORS = { book: '#f0b429', video: '#f85149', paper: '#60a5fa', course: '#4ade80', other: '#8b949e' }

type Props = {
  resource: Resource
  onDelete?: (id: string) => void
}

export default function ResourceRow({ resource: r, onDelete }: Props) {
  const [open, setOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const Icon = TYPE_ICONS[r.type] ?? FileText
  const color = TYPE_COLORS[r.type] ?? '#8b949e'
  const subject = SUBJECTS.find(s => s.key === r.linked_subject)
  const pct = r.total_units ? Math.round((r.current_unit / r.total_units) * 100) : 0

  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] overflow-hidden">
      <button onClick={() => setOpen(o => !o)} className="w-full text-left p-4 hover:bg-[#1c2028] transition-colors">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-[6px] flex items-center justify-center shrink-0" style={{ backgroundColor: color + '22', border: `1px solid ${color}44` }}>
            <Icon size={15} style={{ color }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[#e6edf3] text-[13px] font-medium truncate">{r.title}</p>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[#8b949e] text-[11px] bg-[#21262d] px-2 py-0.5 rounded-[4px]">{r.hours_invested.toFixed(1)}h</span>
                {open ? <ChevronUp size={13} className="text-[#484f58]" /> : <ChevronDown size={13} className="text-[#484f58]" />}
              </div>
            </div>
            <p className="text-[#6e7681] text-[11px] mt-0.5 capitalize">
              {r.type}{subject ? ` · ${subject.label}` : ''}
            </p>
            {r.total_units ? (
              <div className="mt-2">
                <div className="flex justify-between mb-1">
                  <span className="text-[#6e7681] text-[11px]">{r.current_unit}/{r.total_units} {r.unit_label}s</span>
                  <span className="text-[#8b949e] text-[11px]">{pct}%</span>
                </div>
                <ProgressBar value={r.current_unit} max={r.total_units} color={pct >= 100 ? 'green' : pct >= 50 ? 'blue' : 'amber'} />
              </div>
            ) : null}
          </div>
        </div>
      </button>

      {open && (
        <div className="border-t border-[#21262d] px-4 py-3 space-y-2">
          {r.url && (
            <a href={r.url} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[#60a5fa] text-[12px] hover:underline">
              <ExternalLink size={11} /> Open resource
            </a>
          )}
          {r.notes && <p className="text-[#8b949e] text-[12px] leading-relaxed">{r.notes}</p>}
          {r.understanding_avg !== null && (
            <div className="flex items-center gap-2">
              <span className="text-[#6e7681] text-[11px]">Understanding avg</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className={clsx('w-2.5 h-2.5 rounded-sm', (r.understanding_avg ?? 0) >= i ? 'bg-[#4ade80]' : 'bg-[#21262d]')} />
                ))}
              </div>
              <span className="text-[#8b949e] text-[11px]">{Number(r.understanding_avg).toFixed(1)}/5</span>
            </div>
          )}

          {onDelete && (
            <div className="pt-1 border-t border-[#21262d]">
              {confirmDelete ? (
                <div className="flex items-center gap-2">
                  <span className="text-[#f85149] text-[11px]">Delete this resource?</span>
                  <button onClick={() => onDelete(r.id)}
                    className="text-[#f85149] text-[11px] border border-[#8b3030] px-2 py-0.5 rounded-[4px] hover:bg-[#2d1a1a] transition-colors">
                    Yes, delete
                  </button>
                  <button onClick={() => setConfirmDelete(false)}
                    className="text-[#6e7681] text-[11px] border border-[#30363d] px-2 py-0.5 rounded-[4px] hover:border-[#484f58] transition-colors">
                    Cancel
                  </button>
                </div>
              ) : (
                <button onClick={() => setConfirmDelete(true)}
                  className="flex items-center gap-1.5 text-[#484f58] hover:text-[#f85149] text-[11px] transition-colors">
                  <Trash2 size={11} /> Delete resource
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
