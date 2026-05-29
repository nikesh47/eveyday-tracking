'use client'

import { format, parseISO } from 'date-fns'
import { Trash2 } from 'lucide-react'
import { StudySession, SUBJECTS } from '@/types'

type Props = {
  sessions: StudySession[]
  onDelete?: (id: string) => void
}

function fmtDur(s: number) {
  const m = Math.floor(s / 60)
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`
}

export default function SessionLog({ sessions, onDelete }: Props) {
  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-[8px] p-4">
      <h2 className="text-[#e6edf3] text-[13px] font-medium mb-3">Today&apos;s sessions</h2>
      {sessions.length === 0 ? (
        <p className="text-[#484f58] text-[12px]">No sessions yet</p>
      ) : (
        <div className="space-y-2">
          {sessions.map(s => {
            const subj = SUBJECTS.find(x => x.key === s.subject)
            return (
              <div key={s.id} className="flex items-center gap-3 group">
                <div className="w-2 h-2 rounded-full shrink-0 mt-0.5" style={{ backgroundColor: subj?.color ?? '#484f58' }} />
                <div className="flex-1 min-w-0">
                  <p className="text-[#e6edf3] text-[12px] truncate">{subj?.label ?? s.subject}</p>
                  <p className="text-[#6e7681] text-[11px]">
                    {format(parseISO(s.started_at), 'HH:mm')}
                    {s.ended_at ? ` – ${format(parseISO(s.ended_at), 'HH:mm')}` : ''}
                    {s.notes ? ` · ${s.notes.slice(0, 40)}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right">
                    <p className="text-[#8b949e] text-[12px]">{s.duration_seconds ? fmtDur(s.duration_seconds) : '—'}</p>
                    {s.distraction_count > 0 && (
                      <p className="text-[#f85149] text-[10px]">⚡ {s.distraction_count}</p>
                    )}
                  </div>
                  {onDelete && (
                    <button
                      onClick={() => onDelete(s.id)}
                      className="opacity-0 group-hover:opacity-100 text-[#484f58] hover:text-[#f85149] transition-all p-1 rounded"
                      title="Delete session"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
