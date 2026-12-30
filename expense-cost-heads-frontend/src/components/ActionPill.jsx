// Small outline pill for row / header actions (Edit, Delete, Add …): no fill, only the icon is coloured.
// tone: edit (info) | delete (error) | add (success) | neutral. compact → only the icon on mobile. tall → 36px (toolbars, next to inputs).
const TONES = { edit: 'text-info', delete: 'text-error', add: 'text-success', neutral: 'text-subtle' }

export default function ActionPill({ tone = 'neutral', icon: Icon, label, onClick, compact = false, tall = false, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border border-borderStrong bg-transparent text-xs font-semibold text-text transition-colors hover:border-textPlaceholder hover:bg-mutedFill ${tall ? 'h-9 px-3' : 'h-7 px-2.5'} ${className}`}
    >
      {Icon && <Icon size={13} className={`shrink-0 ${TONES[tone] || TONES.neutral}`} />}
      <span className={compact ? 'hidden sm:inline' : ''}>{label}</span>
    </button>
  )
}
