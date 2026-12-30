import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Controller } from 'react-hook-form'
import { LuCheck, LuChevronDown, LuSearch } from 'react-icons/lu'

/*
 * Every field works two ways:
 *  1) Controlled:      <TextBox label="Name" value={v} onChange={setV} error="…" />
 *  2) react-hook-form: <TextBox label="Name" name="name" control={control} rules={{ required: 'Name is required' }} />
 * `required` (or rules.required) shows a red * after the label.
 */

// Every form input (reference): soft grey fill + light border; darker border on hover; white + navy border while typing.
const inputBase =
  'w-full rounded-xl border bg-background px-3 text-sm text-text outline-none transition-colors placeholder:text-muted hover:border-borderStrong focus:!border-primary focus:bg-surface focus:ring-2 focus:ring-[var(--c-primarySoft)] disabled:bg-mutedFill disabled:text-subtle'
const borderFor = (error) => (error ? 'border-error' : 'border-border')

function withController(Field) {
  return function Wrapped({ control, name, rules, defaultValue, ...props }) {
    if (!control) return <Field name={name} {...props} />
    return (
      <Controller
        control={control}
        name={name}
        rules={rules}
        defaultValue={defaultValue}
        render={({ field, fieldState }) => (
          <Field
            {...props}
            name={name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            inputRef={field.ref}
            error={fieldState.error?.message || (fieldState.error ? 'This field is required' : props.error)}
            required={props.required ?? !!rules?.required}
          />
        )}
      />
    )
  }
}

export function FieldShell({ label, required, error, hint, children, className = '' }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-xs font-medium text-textStrong">
          {label}
          {required && <span className="ml-0.5 text-red">*</span>}
        </label>
      )}
      {children}
      {error ? <p className="text-xs font-medium text-red">{error}</p> : hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  )
}

/** prefix: small box on the left inside the field, e.g. "₹". size: 'md' (38px, forms) | 'sm' (34px, toolbars). */
const TextBoxBase = ({ label, required, error, hint, value, onChange, onBlur, inputRef, className, type = 'text', prefix, size = 'md', ...rest }) => {
  const h = size === 'sm' ? 'h-[34px]' : 'h-[38px]' // same heights as Select / pickers
  const input = (
    <input
      ref={inputRef}
      type={type}
      value={value ?? ''}
      onChange={(e) => onChange?.(e.target.value)}
      onBlur={onBlur}
      className={`${inputBase} ${h} ${borderFor(error)} ${prefix ? 'rounded-l-none' : ''}`}
      {...rest}
    />
  )
  return (
    <FieldShell label={label} required={required} error={error} hint={hint} className={className}>
      {prefix ? (
        <div className="flex">
          <span
            className={`flex ${h} shrink-0 items-center rounded-l-xl border border-r-0 bg-mutedFill px-3 text-sm font-semibold text-subtle ${borderFor(error)}`}
          >
            {prefix}
          </span>
          {input}
        </div>
      ) : (
        input
      )}
    </FieldShell>
  )
}

const TextAreaBase = ({ label, required, error, hint, value, onChange, onBlur, inputRef, className, rows = 4, ...rest }) => (
  <FieldShell label={label} required={required} error={error} hint={hint} className={className}>
    <textarea
      ref={inputRef}
      rows={rows}
      value={value ?? ''}
      onChange={(e) => onChange?.(e.target.value)}
      onBlur={onBlur}
      className={`${inputBase} resize-y py-2.5 ${borderFor(error)}`}
      {...rest}
    />
  </FieldShell>
)

/**
 * Searchable single select. The option list opens in a portal (fixed position), so a card with overflow-hidden
 * (Section, Modal, table) never cuts it off; it opens upward when there is no room below and follows on scroll.
 * options: [{ label, value }] (or plain strings). size: 'md' (38px, forms) | 'sm' (34px, toolbars). */
const SelectBase = ({
  label,
  required,
  error,
  hint,
  value,
  onChange,
  onBlur,
  options = [],
  placeholder = 'Select',
  searchable = 'auto', // 'auto' = search box only when there are more than 8 options
  multiple = false,
  size = 'md',
  icon: Icon,
  disabled,
  className,
}) => {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const wrap = useRef(null)
  const opts = useMemo(() => options.map((o) => (typeof o === 'object' ? o : { label: String(o), value: o })), [options])
  // multiple: value is an array; onChange(nextArray, clickedValue) and the list stays open.
  const picked = multiple ? opts.filter((o) => (value || []).map(String).includes(String(o.value))) : []
  const selected = multiple ? picked[0] : opts.find((o) => String(o.value) === String(value))
  const buttonText = multiple ? picked.map((o) => o.label).join(', ') : selected?.label
  const withSearch = searchable === 'auto' ? opts.length > 8 : !!searchable
  const filtered = q ? opts.filter((o) => o.label.toLowerCase().includes(q.toLowerCase())) : opts

  const menu = useRef(null)
  const [pos, setPos] = useState(null) // { left, width, top | bottom, maxH }

  // Place the list under the button (or above it when the space below is small).
  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const r = wrap.current?.getBoundingClientRect()
      if (!r) return
      const below = window.innerHeight - r.bottom - 8
      const above = r.top - 8
      const up = below < 260 && above > below
      const maxH = Math.max(140, Math.min(320, (up ? above : below) - 4))
      setPos(
        up
          ? {
              left: r.left,
              width: r.width,
              bottom: window.innerHeight - r.top + 4,
              maxH,
            }
          : { left: r.left, width: r.width, top: r.bottom + 4, maxH },
      )
    }
    place()
    const onScroll = (e) => !menu.current?.contains(e.target) && place() // list's own scroll doesn't move it
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', place)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const close = () => {
      setOpen(false)
      onBlur?.()
    }
    const onDoc = (e) => !wrap.current?.contains(e.target) && !menu.current?.contains(e.target) && close()
    const onKey = (e) => e.key === 'Escape' && close()
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onBlur])

  return (
    <FieldShell label={label} required={required} error={error} hint={hint} className={className}>
      <div ref={wrap} className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setOpen((o) => !o)
            setQ('')
          }}
          // Every dropdown (toolbar sm + form md): soft grey fill + light border, white with navy border while open.
          className={`${inputBase} ${open ? '!bg-surface' : ''} ${size === 'sm' ? 'h-[34px]' : 'h-[38px]'} flex items-center justify-between gap-2 text-left ${borderFor(error)} ${open ? '!border-primary' : ''}`}
        >
          {Icon && <Icon size={16} className="shrink-0 text-muted" />}
          <span className={`min-w-0 flex-1 truncate ${buttonText ? '' : 'text-muted'}`}>{buttonText || placeholder}</span>
          <LuChevronDown size={16} className={`shrink-0 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
        </button>
        {open &&
          pos &&
          createPortal(
            <div
              ref={menu}
              style={{
                left: pos.left,
                width: pos.width,
                top: pos.top,
                bottom: pos.bottom,
              }}
              className="fixed z-[60] flex flex-col overflow-hidden rounded-xl border border-borderSoft bg-surface shadow-elevated"
            >
              {withSearch && (
                <div className="border-b border-borderSoft p-2">
                  <div className="flex h-8 items-center gap-2 rounded-lg border border-border bg-surface px-2.5 focus-within:border-primary">
                    <LuSearch size={14} className="shrink-0 text-muted" />
                    <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="h-full min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-muted" />
                  </div>
                </div>
              )}
              <ul className="overflow-y-auto p-1" style={{ maxHeight: pos.maxH - (withSearch ? 49 : 0) }} role="listbox">
                {filtered.length === 0 && <li className="px-3 py-2 text-sm text-muted">No options</li>}
                {filtered.map((o) => {
                  const active = multiple ? picked.includes(o) : selected && String(o.value) === String(selected.value)
                  return (
                    <li key={String(o.value)}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          if (multiple) {
                            const list = value || []
                            onChange?.(active ? list.filter((v) => String(v) !== String(o.value)) : [...list, o.value], o.value)
                            return
                          }
                          onChange?.(o.value)
                          setOpen(false)
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${active ? 'bg-accent font-medium text-textStrong' : 'text-text hover:bg-mutedFill'}`}
                      >
                        {multiple ? (
                          <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${active ? 'border-primary bg-primary text-primaryFg' : 'border-borderStrong bg-surface'}`}>
                            {active && <LuCheck size={11} strokeWidth={3} />}
                          </span>
                        ) : (
                          <span className="flex w-4 shrink-0 justify-center">{active && <LuCheck size={15} strokeWidth={2.5} />}</span>
                        )}
                        <span className="min-w-0 flex-1 truncate">{o.label}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>,
            document.body,
          )}
      </div>
    </FieldShell>
  )
}

export const TextBox = withController(TextBoxBase)
export const TextArea = withController(TextAreaBase)
export const Select = withController(SelectBase)
