import type { IconType } from 'react-icons'

// Small outline pill for row / header actions (Edit, Delete, Add …): no fill, only the icon is coloured.
// tone: edit (info) | delete (error) | add (success). compact → only the icon on mobile.
const TONES = { edit: 'text-info', delete: 'text-error', add: 'text-success' }

interface Props {
  tone: keyof typeof TONES
  icon: IconType
  label: string
  onClick: () => void
  compact?: boolean
}

export default function ActionPill({ tone, icon: Icon, label, onClick, compact = false }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-borderStrong bg-transparent text-xs font-semibold text-text transition-colors hover:border-textPlaceholder hover:bg-mutedFill h-7 px-2.5"
    >
      <Icon size={13} className={`shrink-0 ${TONES[tone]}`} />
      <span className={compact ? 'hidden sm:inline' : ''}>{label}</span>
    </button>
  )
}
