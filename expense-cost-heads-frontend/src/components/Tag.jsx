import { TAG_VARIANTS } from '../theme/theme'

/**
 * Status badge: soft fill + soft border + solid text.
 * variant: blue/info | green/success | orange/warning | red/error | purple (= accent) | primary | neutral
 * dot: show a 6px dot before the label.
 */
export default function Tag({ label, variant = 'blue', dot = false, className = '', children }) {
  const v = TAG_VARIANTS[variant] || TAG_VARIANTS.neutral
  return (
    <span
      className={`inline-flex min-h-[22px] items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-xs font-semibold ${className}`}
      style={{ color: v.text, backgroundColor: v.bg, borderColor: v.border }}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: v.text }} />}
      {label ?? children}
    </span>
  )
}
