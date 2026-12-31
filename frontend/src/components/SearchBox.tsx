import { LuSearch, LuX } from 'react-icons/lu'

interface Props {
  value: string
  onChange: (text: string) => void
  placeholder: string
  className?: string
}

/** Search input with a clear button. */
export default function SearchBox({ value, onChange, placeholder, className = '' }: Props) {
  return (
    <div className={`relative ${className}`}>
      <LuSearch size={16} className="pointer-events-none absolute left-[11px] top-[11px] text-faint" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} maxLength={200} className="control !px-[34px]" />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange('')} className="absolute right-2 top-2 flex h-[22px] w-[22px] items-center justify-center rounded-md text-muted hover:text-ink">
          <LuX size={15} />
        </button>
      )}
    </div>
  )
}
