import { Suspense } from 'react'
import ExpenseCostHeads from '../../components/ExpenseCostHeads'
import { ListSkeleton } from '../../components/Loading'

export default function ExpenseCostHeadsPage() {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <ExpenseCostHeads />
    </Suspense>
  )
}
