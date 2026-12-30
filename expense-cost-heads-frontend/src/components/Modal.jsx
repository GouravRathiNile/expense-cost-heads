import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { LuX } from 'react-icons/lu'
import useIsMobile from '../hooks/useIsMobile'

const SIZES = { sm: 'max-w-[420px]', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }

/**
 * Desktop: centered modal. Mobile: bottom sheet with a handle bar.
 * Closes on ✕, overlay click and Esc. showClose={false} hides the ✕ (Esc / overlay still close).
 */
export default function Modal({ open, onClose, title, subtitle, children, footer, size = 'md', closeOnOverlay = true, showClose = true }) {
  const isMobile = useIsMobile()

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null

  const panel = isMobile
    ? 'fixed inset-x-0 bottom-0 max-h-[90vh] rounded-t-sheet animate-sheet-up'
    : `relative w-full ${SIZES[size] || SIZES.md} max-h-[85vh] rounded-sheet border border-borderSoft animate-pop`

  return createPortal(
    <div className={`fixed inset-0 z-50 flex ${isMobile ? '' : 'items-center justify-center p-4'}`} role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-scrim animate-fade" onClick={closeOnOverlay ? onClose : undefined} />
      <div className={`${panel} flex flex-col bg-surface shadow-elevated`}>
        {isMobile && <div className="mx-auto mt-2.5 h-[5px] w-11 shrink-0 rounded-full bg-borderStrong" />}
        {(title || (onClose && showClose)) && (
          <div className="flex shrink-0 items-start gap-3 px-6 pb-3 pt-5">
            <div className="min-w-0 flex-1">
              {title && <h2 className="text-base font-bold text-textStrong">{title}</h2>}
              {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
            </div>
            {onClose && showClose && (
              <button type="button" aria-label="Close" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full bg-mutedFill text-subtle hover:text-text">
                <LuX size={18} />
              </button>
            )}
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div>
        {footer && <div className="flex shrink-0 justify-end gap-3 border-t border-divider px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

