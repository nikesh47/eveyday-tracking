'use client'

import clsx from 'clsx'

type Props = { total?: number; done: number; active?: boolean }

export default function PomoDots({ total = 8, done, active = false }: Props) {
  return (
    <div className="flex gap-1.5 justify-center">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={clsx(
            'w-2.5 h-2.5 rounded-full transition-all',
            i < done        ? 'bg-[#4ade80]' :
            i === done && active ? 'bg-[#f0b429] animate-pulse' :
                                   'bg-[#21262d]'
          )}
        />
      ))}
    </div>
  )
}
