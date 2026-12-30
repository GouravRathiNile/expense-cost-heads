import { useCallback, useSyncExternalStore } from 'react'

const CHANGED = 'stored-value-changed'

const subscribe = (onChange: () => void) => {
  window.addEventListener('storage', onChange) // other tabs
  window.addEventListener(CHANGED, onChange) // this tab
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(CHANGED, onChange)
  }
}

/** A string kept in localStorage; null when not set (and while rendering on the server). */
export function useStoredValue(key: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null,
  )
  const save = useCallback(
    (next: string) => {
      localStorage.setItem(key, next)
      window.dispatchEvent(new Event(CHANGED))
    },
    [key],
  )
  return [value, save] as const
}
