import type { ReactNode } from 'react'

/** Card heading with the gold bar in front. */
export default function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="flex min-w-0 items-center gap-2.5 text-lg font-semibold">
      <span aria-hidden className="h-4 w-1 shrink-0 rounded-sm bg-gold" />
      <span className="min-w-0 break-words">{children}</span>
    </h2>
  )
}
