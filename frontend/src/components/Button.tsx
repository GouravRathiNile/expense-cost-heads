import type { ButtonHTMLAttributes } from 'react'
import type { IconType } from 'react-icons'

const VARIANTS = {
  primary: 'border-brand bg-brand text-onFill shadow-1 hover:border-brandHover hover:bg-brandHover',
  secondary: 'border-line2 bg-surface text-ink2 shadow-1 hover:border-lineHover hover:bg-surface2',
  ghost: 'border-transparent bg-transparent text-ink2 hover:border-line hover:bg-surface2',
  danger: 'border-badFill bg-badFill text-onFill shadow-1 hover:border-badFillHover hover:bg-badFillHover',
}
const SIZES = { md: 'h-[38px] px-[18px] text-base', sm: 'h-[30px] px-3 text-sm' }
const ICON_SIZES = { md: 'h-[38px] w-[38px]', sm: 'h-[30px] w-[30px]' }
const BASE = 'inline-flex shrink-0 items-center justify-center gap-[7px] whitespace-nowrap rounded-full border font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50'

export const Spinner = ({ size = 15 }: { size?: number }) => (
  <span aria-hidden className="shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent" style={{ width: size, height: size }} />
)

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS
  size?: keyof typeof SIZES
  icon?: IconType
  /** Shows a spinner in place of the icon and disables the button. */
  loading?: boolean
}

/** Pill button. primary = the main action, danger = delete, ghost = low priority. */
export default function Button({ children, variant = 'secondary', size = 'md', icon: Icon, loading = false, disabled, className = '', type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} disabled={disabled || loading} className={`${BASE} ${SIZES[size]} ${VARIANTS[variant]} ${className}`} {...rest}>
      {loading ? <Spinner /> : Icon && <Icon size={size === 'sm' ? 14 : 16} className="shrink-0" />}
      {children}
    </button>
  )
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconType
  title: string
  variant?: keyof typeof VARIANTS
  size?: keyof typeof SIZES
}

/** Button with only an icon; `title` is its name for screen readers and the tooltip. */
export function IconButton({ icon: Icon, title, variant = 'secondary', size = 'md', className = '', ...rest }: IconButtonProps) {
  return (
    <button type="button" title={title} aria-label={title} className={`${BASE} ${ICON_SIZES[size]} ${VARIANTS[variant]} ${className}`} {...rest}>
      <Icon size={size === 'sm' ? 14 : 16} />
    </button>
  )
}
