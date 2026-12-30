import { lazy } from 'react'

const ExpenseCostHeads = lazy(() => import('./ExpenseCostHeads'))
const ExpenseCostHeadsPdf = lazy(() => import('./ExpenseCostHeadsPdf'))

export default [
  { path: '/expense-cost-head', element: <ExpenseCostHeads /> }, // optional ?category=
  { path: '/expense-cost-head/pdf', element: <ExpenseCostHeadsPdf /> }, // state: { category }
]
