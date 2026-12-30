/**
 * Label / value grid (read-only details). fields: [{ label, value, wide? }] – wide spans the full row.
 * className sets the columns, e.g. "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3".
 * Used by: AMC details / edit, Guest Glitch details / close, Credit Application details.
 */
export default function FieldGrid({ fields, className = 'grid-cols-2' }) {
  return (
    <dl className={`grid gap-x-4 gap-y-3 ${className}`}>
      {fields.map((f) => (
        <div key={f.label} className={`min-w-0 ${f.wide ? 'col-span-full' : ''}`}>
          <dt className="text-xs text-subtle">{f.label}</dt>
          <dd className="mt-0.5 whitespace-pre-line break-words text-sm font-semibold text-textStrong">{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}
