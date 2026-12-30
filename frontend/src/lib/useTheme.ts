import { useEffect } from 'react'
import { THEME_KEY } from './theme'
import { useStoredValue } from './useStoredValue'

/** Light by default. The choice is saved in this browser; app/layout.tsx applies it before the first paint. */
export function useTheme() {
  const [mode, save] = useStoredValue(THEME_KEY)
  const isDark = mode === 'dark'
  useEffect(() => {
    // Read the saved value itself: during hydration `mode` is still the server's null.
    document.documentElement.classList.toggle('dark', localStorage.getItem(THEME_KEY) === 'dark')
  }, [isDark])
  return { isDark, toggle: () => save(isDark ? 'light' : 'dark') }
}
