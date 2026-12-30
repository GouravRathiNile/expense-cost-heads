'use client'

import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { LuArrowLeft } from 'react-icons/lu'
import { IconButton } from './Button'

interface Props {
  title: string
  highlight?: string
  subtitle?: string
  /** Page the back button opens. */
  backTo: string
  children?: ReactNode
}

/** Page header: back button, title and the page's own buttons (children) on the right. */
export default function ScreenHeader({ title, highlight, subtitle, backTo, children }: Props) {
  const router = useRouter()
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <IconButton icon={LuArrowLeft} title="Back" onClick={() => router.push(backTo)} />
      <div className="min-w-[200px] flex-1">
        <h1 className="break-words text-xl font-extrabold tracking-tight text-textStrong">
          {title}
          {highlight && <span className="text-primary"> {highlight}</span>}
        </h1>
        {subtitle && <p className="break-words text-sm text-subtle">{subtitle}</p>}
      </div>
      {children && <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>}
    </div>
  )
}
