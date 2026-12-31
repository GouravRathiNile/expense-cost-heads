import type { ReactNode } from 'react'

interface Props {
  title: string
  subtitle: string
  /** The page's own buttons, on the right. */
  children?: ReactNode
}

export default function PageHeader({ title, subtitle, children }: Props) {
  return (
    <div className="mb-[18px] flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="break-words text-xl font-bold tracking-[-0.01em]">{title}</h1>
        <p className="mt-1 break-words text-muted">{subtitle}</p>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </div>
  )
}
