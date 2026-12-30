import { LuSearch, LuX } from 'react-icons/lu'

interface Props {
  value: string
  onChange: (text: string) => void
  placeholder?: string
  className?: string
}

/** Toolbar search input (34px, soft grey fill like every dropdown; white while typing) with a clear button. onChange(text). */
export default function SearchBox({ value, onChange, placeholder = 'Search', className = '' }: Props) {
  return (
    <div className={`flex h-[34px] min-w-0 items-center gap-2 rounded-xl border border-border bg-background px-3 transition-colors hover:border-borderStrong focus-within:!border-primary focus-within:bg-surface ${className}`}>
      <LuSearch size={16} className="shrink-0 text-muted" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-full min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-muted"
      />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange('')} className="rounded-md p-0.5 text-muted hover:text-text">
          <LuX size={15} />
        </button>
      )}
    </div>
  )
}
