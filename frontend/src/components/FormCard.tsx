import type { ReactNode } from 'react'
import SectionTitle from './SectionTitle'

interface Props {
  title: string
  /** Number shown in a pill on the right of the title bar. */
  count?: number
  children: ReactNode
}

/** One section of a form: white card with a title bar. */
export default function FormCard({ title, count, children }: Props) {
  return (
    <section className="card mb-4">
      <div className="flex items-center justify-between gap-3 border-b border-line px-[18px] py-3.5">
        <SectionTitle>{title}</SectionTitle>
        {count !== undefined && <span className="inline-flex h-[22px] min-w-6 items-center justify-center rounded-full bg-brand50 px-2 text-xs font-bold tabular-nums text-brandText">{count}</span>}
      </div>
      <div className="p-[18px]">{children}</div>
    </section>
  )
}
