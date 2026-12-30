import type { ButtonHTMLAttributes } from 'react'
import type { IconType } from 'react-icons'

// Same look everywhere (reference): pill shape, medium text.
//  primary = solid dark navy (accentFg) · outline / secondary / soft / info = light border, transparent, dark text
//  colour variants (danger / success / warning + *Soft) keep their colours for approve / reject / return.
const NEUTRAL = 'border border-borderStrong bg-transparent text-text hover:border-textPlaceholder hover:bg-mutedFill'
const VARIANTS = {
  primary: 'bg-accentFg text-surface shadow-subtle hover:opacity-90',
  secondary: NEUTRAL,
  outline: NEUTRAL,
  soft: NEUTRAL,
  info: NEUTRAL,
  ghost: 'bg-transparent text-text hover:bg-mutedFill',
  danger: 'bg-error text-onAccent shadow-subtle hover:brightness-95',
  success: 'bg-success text-onAccent shadow-subtle hover:brightness-95',
  warning: 'bg-warning text-onAccent shadow-subtle hover:brightness-95',
  successSoft: 'bg-successSoft text-success border border-successBorder hover:border-success',
  errorSoft: 'bg-errorSoft text-error border border-errorBorder hover:border-error',
  warningSoft: 'bg-warningSoft text-warning border border-warningBorder hover:border-warning',
}
const SIZES = {
  sm: 'min-h-[30px] px-3 text-xs gap-1.5',
  md: 'min-h-[36px] px-4 text-[13px] gap-2',
  lg: 'min-h-[40px] px-5 text-sm gap-2',
}
const ICON = { sm: 14, md: 15, lg: 16 }

/**
 * Pill buttons. Variants: primary (dark navy) | outline / secondary / soft / info (light border) | ghost | danger | success | warning |
 * successSoft | errorSoft | warningSoft (approve / reject / return). Sizes: sm 30 / md 36 / lg 40 (default).
 * `loading` shows a spinner and disables the button. Disabled/loading → 50% opacity.
 */
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS
  size?: keyof typeof SIZES
  loading?: boolean
  icon?: IconType
}

export default function Button({
  children,
  variant = 'primary',
  size = 'lg',
  loading = false,
  disabled,
  icon: Icon,
  className = '',
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded-full py-1.5 text-center font-medium leading-tight transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${
        SIZES[size]
      } ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {loading ? (
        <span className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        Icon && <Icon size={ICON[size]} className="shrink-0" />
      )}
      {children !== undefined && <span className="line-clamp-2">{children}</span>}
    </button>
  )
}

interface IconButtonProps {
  icon: IconType
  title: string
  onClick: () => void
  disabled?: boolean
}

/** Round icon button used in headers. */
export function IconButton({ icon: Icon, onClick, title, disabled }: IconButtonProps) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-borderStrong bg-transparent text-subtle transition-colors hover:border-textPlaceholder hover:bg-mutedFill hover:text-text disabled:opacity-50"
    >
      <Icon size={17} />
    </button>
  )
}
