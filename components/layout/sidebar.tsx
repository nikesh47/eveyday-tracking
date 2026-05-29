'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { differenceInDays, parseISO } from 'date-fns'
import {
  LayoutDashboard, CheckSquare, Timer, Calendar,
  CalendarDays, CalendarRange, History,
  Target, BookOpen, Mail, LineChart, Settings,
} from 'lucide-react'

type NavItem = { label: string; href: string; icon: React.ElementType }
type NavSection = { title: string; items: NavItem[] }

const NAV: NavSection[] = [
  {
    title: 'MAIN',
    items: [
      { label: 'Dashboard',      href: '/dashboard',      icon: LayoutDashboard },
      { label: 'Daily check-in', href: '/checkin',        icon: CheckSquare },
      { label: 'Study timer',    href: '/timer',          icon: Timer },
      { label: 'Calendar',       href: '/calendar',       icon: Calendar },
    ],
  },
  {
    title: 'REVIEW',
    items: [
      { label: 'Weekly review',  href: '/weekly-review',  icon: CalendarDays },
      { label: 'Monthly review', href: '/monthly-review', icon: CalendarRange },
      { label: 'History log',    href: '/history',        icon: History },
    ],
  },
  {
    title: 'GROWTH',
    items: [
      { label: 'Goal tracker',      href: '/goals',     icon: Target },
      { label: 'Resource library',  href: '/resources', icon: BookOpen },
      { label: 'Monthly letter',    href: '/letters',   icon: Mail },
    ],
  },
  {
    title: 'INSIGHTS',
    items: [
      { label: 'Analytics', href: '/analytics', icon: LineChart },
    ],
  },
  {
    title: 'SYSTEM',
    items: [
      { label: 'Settings', href: '/settings', icon: Settings },
    ],
  },
]

type Props = { userName: string; startDate: string }

export default function Sidebar({ userName, startDate }: Props) {
  const pathname = usePathname()
  const dayNumber = Math.max(1, differenceInDays(new Date(), parseISO(startDate)) + 1)

  return (
    <aside className="fixed left-0 top-0 h-screen w-[190px] bg-[#161b22] border-r border-[#30363d] flex flex-col z-40 overflow-y-auto">
      {/* Logo */}
      <div className="px-4 pt-5 pb-4 border-b border-[#21262d]">
        <div className="text-[#4ade80] text-[14px] font-medium">Transform</div>
        <div className="text-[#6e7681] text-[11px] mt-0.5">6 months · day {dayNumber}</div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-3">
        {NAV.map(section => (
          <div key={section.title}>
            <div className="text-[#484f58] text-[10px] font-medium tracking-wider px-2 mb-1">
              {section.title}
            </div>
            {section.items.map(item => {
              const active = pathname === item.href || pathname.startsWith(item.href + '/')
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={[
                    'flex items-center gap-2.5 px-2 py-1.5 rounded-[6px] text-[13px] transition-colors mb-0.5 border-l-2',
                    active
                      ? 'border-[#4ade80] text-[#4ade80] bg-[#1c2d1e]'
                      : 'border-transparent text-[#8b949e] hover:text-[#e6edf3] hover:bg-[#21262d]',
                  ].join(' ')}
                >
                  <item.icon size={14} strokeWidth={1.5} className="shrink-0" />
                  {item.label}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div className="px-4 py-3 border-t border-[#21262d]">
        <div className="text-[#8b949e] text-[12px] truncate">{userName}</div>
      </div>
    </aside>
  )
}
