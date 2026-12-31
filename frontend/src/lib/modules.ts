import type { IconType } from 'react-icons'
import { LuReceiptText } from 'react-icons/lu'

export interface AppModule {
  key: string
  label: string
  description: string
  icon: IconType
  path: string
}

/** Modules shown on Home, in the sidebar and in the search. */
export const MODULES: AppModule[] = [
  {
    key: 'ExpenseCostHead',
    label: 'Expense Cost Head',
    description: 'Expense categories, heads and items',
    icon: LuReceiptText,
    path: '/expense-cost-head',
  },
]

/** The module the current page belongs to. */
export const findActiveModule = (pathname: string) => MODULES.find((m) => pathname === m.path || pathname.startsWith(`${m.path}/`))
