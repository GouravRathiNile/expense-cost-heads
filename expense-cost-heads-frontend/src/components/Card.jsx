import { forwardRef } from 'react'

const PAD = { none: '', sm: 'p-3', md: 'p-4', lg: 'p-5' }

/** Surface card: radius 16, navy-tinted shadow, no border. padded: true | 'none' | 'sm' | 'md' | 'lg' */
const Card = forwardRef(function Card({ children, className = '', onClick, padded = true, ...rest }, ref) {
  const pad = padded === true ? PAD.md : padded === false ? PAD.none : PAD[padded] ?? PAD.md
  return (
    <div
      ref={ref}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onClick(e)) : undefined}
      className={`rounded-2xl bg-surface shadow-card ${pad} ${onClick ? 'cursor-pointer hover:shadow-elevated' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
})

export default Card
