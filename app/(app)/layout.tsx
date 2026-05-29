import { redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import Sidebar from '@/components/layout/sidebar'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = createServerSupabaseClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('name, start_date')
    .eq('id', session.user.id)
    .single()

  return (
    <div className="flex min-h-screen bg-[#0d1117]">
      <Sidebar
        userName={profile?.name ?? session.user.email ?? 'User'}
        startDate={profile?.start_date ?? new Date().toISOString().split('T')[0]}
      />
      <main className="flex-1 ml-[190px] min-h-screen">
        {children}
      </main>
    </div>
  )
}
