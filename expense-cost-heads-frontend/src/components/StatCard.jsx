/**
 * Summary number card (compact): label, big value, caption, icon on the right.
 * tone: icon colour – 'info' (default) | 'primary' | 'success' | 'warning' | 'error' | 'violet' | 'teal' | 'pink' | 'cyan' | 'amber' …
 * onClick → the card is a button (e.g. status filter); active → grey border (same as the selected tab) + soft grey fill.
 */
export default function StatCard({ icon: Icon, label, value, caption, onClick, active = false, tone = 'info' }) {
  const body = (
    <>
      <div className="min-w-0">
        <p className={`text-xs font-semibold ${active ? 'text-textStrong' : 'text-subtle'}`}>{label}</p>
        <p className="mt-1 text-xl font-extrabold leading-none tracking-tight text-textStrong tabular-nums">{value}</p>
        {caption && <p className="mt-1 truncate text-xs text-muted">{caption}</p>}
      </div>
      {Icon && <Icon size={18} className="shrink-0" style={{ color: `var(--c-${tone})` }} />}
    </>
  )
  const base = 'flex items-start justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left shadow-card'
  if (!onClick) return <div className={`${base} border-borderSoft bg-surface`}>{body}</div>
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`${base} w-full transition-all duration-200 ${
        active ? 'border-tabActiveBorder bg-background' : 'border-borderSoft bg-surface hover:-translate-y-0.5 hover:border-borderStrong hover:shadow-elevated'
      }`}
    >
      {body}
    </button>
  )
}
