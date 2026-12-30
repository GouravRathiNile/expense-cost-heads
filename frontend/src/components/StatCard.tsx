import type { IconType } from 'react-icons'

interface Props {
  icon: IconType
  label: string
  value: string
  caption: string
  /** Icon colour. */
  tone: 'info' | 'violet' | 'teal'
}

/** Summary number card (compact): label, big value, caption, icon on the right. */
export default function StatCard({ icon: Icon, label, value, caption, tone }: Props) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl border border-borderSoft bg-surface px-3.5 py-3 text-left shadow-card">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-subtle">{label}</p>
        <p className="mt-1 text-xl font-extrabold leading-none tracking-tight text-textStrong tabular-nums">{value}</p>
        <p className="mt-1 truncate text-xs text-muted">{caption}</p>
      </div>
      <Icon size={18} className="shrink-0" style={{ color: `var(--c-${tone})` }} />
    </div>
  )
}
