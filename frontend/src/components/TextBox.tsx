import { type InputHTMLAttributes, useId } from 'react'

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  label: string
  value: string
  onChange: (text: string) => void
  error?: string
  /** Help text below the field; an error takes its place. */
  hint?: string
}

/** Text field with its label above and the error below. `required` adds a * to the label. */
export default function TextBox({ label, required, error, hint, value, onChange, className = '', ...rest }: Props) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-[5px] block text-xs font-semibold tracking-[0.01em] text-muted">
        {label}
        {required && ' *'}
      </label>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className="control" {...rest} />
      {!error && hint && <p className="mt-1 text-xs text-faint">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-bad">
          {error}
        </p>
      )}
    </div>
  )
}
