import type { ReactNode } from 'react'
import type { IconType } from 'react-icons'

interface Props {
  icon: IconType
  text: string
  hint?: string
  /** Something went wrong (red icon). */
  error?: boolean
  /** Button or link below the text. */
  children?: ReactNode
}

/** Card for "nothing here" and "could not load". */
export default function NoData({ icon: Icon, text, hint, error = false, children }: Props) {
  return (
    <div className="card px-5 py-12 text-center text-muted">
      <span className={`mb-2.5 inline-flex h-14 w-14 items-center justify-center rounded-card ${error ? 'bg-badBg text-bad' : 'bg-brand50 text-brandText'}`}>
        <Icon size={28} />
      </span>
      <p className="mb-[3px] text-lg font-bold text-ink">{text}</p>
      {hint && <p>{hint}</p>}
      {children && <div className="mt-3">{children}</div>}
    </div>
  )
}
