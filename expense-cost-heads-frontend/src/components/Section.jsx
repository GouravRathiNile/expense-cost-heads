/**
 * Card section with a header (optional step number, title, icon, hint, right-side slot) and a body.
 * Used for form sections and filter blocks. bodyClassName replaces the default "space-y-4 p-5".
 */
export default function Section({ step, icon: Icon, title, hint, right, children, className = '', bodyClassName = 'space-y-4 p-5' }) {
  return (
    <section className={`overflow-hidden rounded-2xl border border-borderSoft bg-surface shadow-card ${className}`}>
      {(title || right) && (
        <div className="flex items-center gap-3 border-b border-borderSoft px-5 py-3.5">
          {step !== undefined && (
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primarySoft text-xs font-bold text-primary">{step}</span>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="flex items-center gap-2 text-sm font-bold text-textStrong">
              {title}
              {Icon && <Icon size={15} className="text-info" />}
            </h2>
            {hint && <p className="text-xs text-subtle">{hint}</p>}
          </div>
          {right}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  )
}
