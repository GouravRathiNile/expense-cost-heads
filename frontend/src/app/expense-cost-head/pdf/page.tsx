import { Suspense } from 'react'
import ExpenseCostHeadsPdf from '../../../components/ExpenseCostHeadsPdf'
import { CardSpinner } from '../../../components/Loading'

export default function ExpenseCostHeadsPdfPage() {
  return (
    <Suspense fallback={<CardSpinner />}>
      <ExpenseCostHeadsPdf />
    </Suspense>
  )
}
