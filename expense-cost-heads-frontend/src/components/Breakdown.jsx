import { fmtWhole } from '../theme/theme'
import Section from './Section'

/**
 * Report panel: a list of rows, each with a label, a value and a bar (largest value = full bar).
 * items: [{ label, count, value? }] – count sizes the bar; value (optional) is shown instead of the count, e.g. "3 · ₹ 4,00,000".
 * Used by: Incident Report, Credit Application report.
 */
export default function Breakdown({ title, icon, hint, items, empty = 'No data' }) {
  const max = Math.max(1, ...items.map((i) => i.count))
  return (
    <Section title={title} icon={icon} hint={hint} bodyClassName="p-4">
      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">{empty}</p>
      ) : (
        <ul className="space-y-2.5">
          {items.map((i) => (
            <li key={i.label}>
              <div className="mb-1 flex items-center justify-between gap-3 text-[13px]">
                <span className="min-w-0 truncate text-text" title={i.label}>
                  {i.label}
                </span>
                <span className="shrink-0 font-semibold text-textStrong tabular-nums">{i.value ?? fmtWhole(i.count)}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-mutedFill">
                <div className="h-full rounded-full bg-primary" style={{ width: `${(i.count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}
