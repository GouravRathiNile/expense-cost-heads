import { Suspense } from 'react'
import ExpenseCostHeadsPdf from '../../../components/ExpenseCostHeadsPdf'
import Loader from '../../../components/Loader'

export default function ExpenseCostHeadsPdfPage() {
  return (
    <Suspense fallback={<Loader />}>
      <ExpenseCostHeadsPdf />
    </Suspense>
  )
}
