import { ReactNode } from 'react'
import clsx from 'clsx'

type Props = {
  children: ReactNode
  className?: string
  title?: string
  subtitle?: string
}

export default function Card({ children, className, title, subtitle }: Props) {
  return (
    <div className={clsx('bg-[#161b22] border border-[#30363d] rounded-[8px] p-4', className)}>
      {(title || subtitle) && (
        <div className="mb-4">
          {title && <h2 className="text-[#e6edf3] text-[13px] font-medium">{title}</h2>}
          {subtitle && <p className="text-[#6e7681] text-[11px] mt-0.5">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  )
}
