type Props = {
  left: React.ReactNode
  right?: React.ReactNode
}

export default function Topbar({ left, right }: Props) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-[#21262d] bg-[#0d1117]">
      <div>{left}</div>
      {right && <div className="flex items-center gap-3">{right}</div>}
    </div>
  )
}
