import type { ReactNode } from 'react'
import type { IconType } from 'react-icons'
import { LuInbox } from 'react-icons/lu'

interface Props {
  text?: string
  subtitle?: string
  icon?: IconType
  className?: string
  children?: ReactNode
}

/** Empty state: centred card with a round icon badge. */
export default function NoData({ text = 'No Data Found', subtitle, icon: Icon = LuInbox, className = '', children }: Props) {
  return (
    <div className={`flex justify-center py-10 ${className}`}>
      <div className="flex w-full max-w-[420px] flex-col items-center gap-2 rounded-sheet border border-border bg-surface px-6 py-8 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-mutedFill text-subtle">
          <Icon size={26} />
        </span>
        <p className="text-sm font-semibold text-textStrong">{text}</p>
        {subtitle && <p className="text-sm text-subtle">{subtitle}</p>}
        {children}
      </div>
    </div>
  )
}
