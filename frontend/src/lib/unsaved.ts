import { useEffect } from 'react'

let unsaved = false // only one form is open at a time

/** Call with true while a form has changes that are not saved. Closing or reloading the tab then asks first. */
export function useUnsavedGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return
    unsaved = true
    const ask = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', ask)
    return () => {
      unsaved = false
      window.removeEventListener('beforeunload', ask)
    }
  }, [dirty])
}

/** True when nothing would be lost, or the user agrees to lose it. Ask before closing a form. */
export const confirmLeave = () => !unsaved || window.confirm('Discard unsaved changes?')
