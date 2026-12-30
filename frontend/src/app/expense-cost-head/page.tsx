import { Suspense } from 'react'
import ExpenseCostHeads from '../../components/ExpenseCostHeads'
import Loader from '../../components/Loader'

export default function ExpenseCostHeadsPage() {
  return (
    <Suspense fallback={<Loader />}>
      <ExpenseCostHeads />
    </Suspense>
  )
}
