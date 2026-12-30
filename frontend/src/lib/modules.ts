import type { IconType } from 'react-icons'
import { LuReceiptText } from 'react-icons/lu'

export interface AppModule {
  key: string
  label: string
  description: string
  icon: IconType
  /** Colour family of the icon (a token in lib/theme.ts with *Soft and *Border). */
  tone: string
  path: string
}

/** Modules shown on Home, in the sidebar and in the module search. */
export const MODULES: AppModule[] = [
  {
    key: 'ExpenseCostHead',
    label: 'Expense Cost Head',
    description: 'Expense categories, heads and items',
    icon: LuReceiptText,
    tone: 'amber',
    path: '/expense-cost-head',
  },
]

export const toneStyle = (tone: string) => ({
  backgroundColor: `var(--c-${tone}Soft)`,
  borderColor: `var(--c-${tone}Border)`,
  color: `var(--c-${tone})`,
})

/** The module the current page belongs to. */
export const findActiveModule = (pathname: string) => MODULES.find((m) => pathname === m.path || pathname.startsWith(`${m.path}/`))

/** Modules whose name or description contains the text. Empty text → all. */
export const searchModules = (text: string) => {
  const t = text.trim().toLowerCase()
  return MODULES.filter((m) => `${m.label} ${m.description}`.toLowerCase().includes(t))
}
