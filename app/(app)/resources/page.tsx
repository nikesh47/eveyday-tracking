'use client'

import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { Resource, StudySubject } from '@/types'
import ResourceRow from '@/components/resources/resource-row'
import ResourceForm from '@/components/resources/resource-form'
import AiInsightBox from '@/components/ui/ai-insight-box'
import StatCard from '@/components/ui/stat-card'
import clsx from 'clsx'

const FILTERS = ['all', 'in_progress', 'completed', 'course', 'book', 'paper', 'video'] as const
type Filter = typeof FILTERS[number]

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState<Filter>('all')

  useEffect(() => { load() }, [])

  async function load() {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return
    const { data } = await supabase
      .from('resources').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false })
    setResources((data ?? []) as Resource[])
    setLoading(false)
  }

  async function handleDelete(id: string) {
    await fetch('/api/resources', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    setResources(prev => prev.filter(r => r.id !== id))
  }

  async function handleAdd(formData: {
    title: string; type: string; url: string; total_units: number | null;
    unit_label: string; linked_subject: StudySubject | null; notes: string
  }) {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return
    const { data } = await supabase.from('resources').insert({
      user_id: session.user.id, ...formData, status: 'not_started', current_unit: 0, hours_invested: 0,
    }).select().single()
    if (data) setResources(p => [data as Resource, ...p])
    setShowForm(false)
  }

  const filtered = resources.filter(r => {
    if (filter === 'all') return true
    if (filter === 'in_progress' || filter === 'completed') return r.status === filter
    return r.type === filter
  })

  const inProgress = resources.filter(r => r.status === 'in_progress')
  const completed = resources.filter(r => r.status === 'completed')
  const totalHours = resources.reduce((s, r) => s + (r.hours_invested ?? 0), 0)

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[#e6edf3] text-lg font-medium">Resource library</h1>
          <p className="text-[#6e7681] text-[12px] mt-0.5">{resources.length} resources · {totalHours.toFixed(0)}h invested</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 bg-[#238636] hover:bg-[#2ea043] text-[#e6edf3] text-[13px] font-medium px-3 py-2 rounded-[6px] transition-colors">
          <Plus size={14} /> Add resource
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <StatCard label="Total" value={resources.length.toString()} sub={`${inProgress.length} in progress`} accent="blue" />
        <StatCard label="Hours this month" value={`${totalHours.toFixed(0)}h`} accent="green" />
        <StatCard label="Completed" value={completed.length.toString()} accent="purple" />
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap mb-5">
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={clsx('px-3 py-1.5 rounded-full text-[12px] border capitalize transition-colors',
              filter === f ? 'bg-[#1c2d1e] border-[#238636] text-[#4ade80]' : 'border-[#30363d] text-[#6e7681] hover:border-[#484f58]')}>
            {f.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-[#8b949e] text-[13px]">Loading…</p>
      ) : (
        <>
          {/* In progress section */}
          {(filter === 'all' || filter === 'in_progress') && (
            <div className="mb-5">
              <h2 className="text-[#8b949e] text-[11px] uppercase tracking-wider mb-3">In progress</h2>
              {inProgress.length === 0 ? (
                <p className="text-[#484f58] text-[12px]">No resources in progress</p>
              ) : (
                <div className="space-y-2">
                  {inProgress.filter(r => filter === 'all' || filter === 'in_progress' || r.type === filter)
                    .map(r => <ResourceRow key={r.id} resource={r} onDelete={handleDelete} />)}
                </div>
              )}
            </div>
          )}

          {/* Other resources */}
          <div className="space-y-2">
            {filtered.filter(r => r.status !== 'in_progress').map(r => <ResourceRow key={r.id} resource={r} onDelete={handleDelete} />)}
          </div>

          {filtered.length === 0 && (
            <p className="text-[#484f58] text-[13px] text-center py-8">No resources found</p>
          )}

          <div className="mt-6">
            <AiInsightBox endpoint="/api/ai/resource-insight" body={{ resources }} />
          </div>
        </>
      )}

      {showForm && <ResourceForm onSave={handleAdd} onClose={() => setShowForm(false)} />}
    </div>
  )
}
