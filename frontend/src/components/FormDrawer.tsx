'use client'

import { type FormEvent, type ReactNode, type RefObject, useLayoutEffect, useRef } from 'react'
import { LuX } from 'react-icons/lu'
import { confirmLeave } from '../lib/unsaved'
import { IconButton } from './Button'
import FormError from './FormError'

interface Props {
  title: string
  subtitle: string
  form: RefObject<HTMLFormElement | null>
  onSubmit: (e: FormEvent) => void
  /** Error shown at the top of the form. */
  message: string
  /** While saving, the panel cannot be closed. */
  saving: boolean
  /** Shows the "Unsaved changes" badge. */
  dirty: boolean
  onClose: () => void
  children: ReactNode
  /** Buttons at the bottom, always visible. Gets the function that closes the panel. */
  footer: (close: () => void) => ReactNode
}

/**
 * Form (one or more FormCards) in a panel that slides in from the right (full width on phones). Render it only while open.
 * ✕, Esc and a click outside close it, and ask first when there are unsaved changes.
 * A native modal <dialog> keeps the keyboard inside the panel.
 */
export default function FormDrawer({ title, subtitle, form, onSubmit, message, saving, dirty, onClose, children, footer }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = dialog.current!
    // The page's scrollbar goes away while the panel is open; the same space keeps the page from jumping sideways.
    document.body.style.paddingRight = `${window.innerWidth - document.documentElement.clientWidth}px`
    el.showModal()
    el.querySelector('input')?.focus()
    return () => {
      el.close()
      document.body.style.paddingRight = ''
    }
  }, [])

  const close = () => {
    if (!saving && confirmLeave()) onClose()
  }

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onMouseDown={(e) => e.target === e.currentTarget && close()} // the dialog itself is only hit outside the panel
      onCancel={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        e.preventDefault()
        close()
      }}
      className="drawer fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-none bg-page text-ink shadow-3 sm:w-[520px]"
    >
      <form ref={form} onSubmit={onSubmit} noValidate className="flex h-full flex-col">
        <header className="flex shrink-0 items-start gap-3 px-4 pb-[18px] pt-5 sm:px-5">
          <div className="min-w-0 flex-1">
            <h2 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xl font-bold tracking-[-0.01em]">
              {title}
              {dirty && (
                <span className="inline-flex h-[22px] items-center gap-1.5 rounded-full bg-warnBg px-[9px] text-[11.5px] font-semibold tracking-normal text-warn before:h-1.5 before:w-1.5 before:rounded-full before:bg-current before:opacity-75">
                  Unsaved changes
                </span>
              )}
            </h2>
            <p className="mt-1 break-words text-muted">{subtitle}</p>
          </div>
          <IconButton icon={LuX} variant="ghost" title="Close" onClick={close} disabled={saving} className="-mr-2 -mt-1" />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5">
          <FormError text={message} />
          {children}
        </div>
        <footer className="mx-4 mb-4 mt-3 flex shrink-0 flex-wrap items-center gap-1 rounded-panel border border-line bg-surface px-2.5 py-2.5 sm:mx-5 sm:gap-2.5 sm:px-3.5 shadow-2">{footer(close)}</footer>
      </form>
    </dialog>
  )
}
