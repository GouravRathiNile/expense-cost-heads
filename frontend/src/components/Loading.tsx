import { Spinner } from './Button'

/** Grey placeholder rows while the list loads. */
export function ListSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="card divide-y divide-line">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex gap-6 px-[18px] py-4">
          <span className="skeleton" style={{ width: `${18 + ((i * 7) % 12)}%` }} />
          <span className="skeleton" style={{ width: `${35 + ((i * 17) % 30)}%` }} />
        </div>
      ))}
    </div>
  )
}

/** Spinner in the middle of a card. */
export function CardSpinner() {
  return (
    <div role="status" aria-label="Loading" className="card flex justify-center py-24 text-muted">
      <Spinner size={22} />
    </div>
  )
}
