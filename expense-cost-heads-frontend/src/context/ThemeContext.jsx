import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { applyPalette } from '../theme/theme'

const STORAGE_KEY = 'baikalsphere.themeMode' // 'light' | 'dark' | 'system' (default: light)
const ThemeContext = createContext(null)
const media = () => window.matchMedia('(prefers-color-scheme: dark)')

export const getSavedMode = () => {
  const v = typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_KEY)
  return v === 'dark' || v === 'system' ? v : 'light'
}
export const resolveMode = (mode) => (mode === 'system' ? (media().matches ? 'dark' : 'light') : mode)

/** Light by default (matches the web reference). Dark via the header moon/sun button; 'system' = follow the OS. */
export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(getSavedMode)
  const [systemDark, setSystemDark] = useState(() => media().matches)
  const resolved = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode

  useEffect(() => {
    const mql = media()
    const onChange = () => setSystemDark(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  useLayoutEffect(() => applyPalette(resolved), [resolved])

  const changeMode = useCallback((m) => {
    setMode(m)
    if (m === 'light') localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, m)
  }, [])

  const toggle = useCallback(() => changeMode(resolved === 'dark' ? 'light' : 'dark'), [resolved, changeMode])

  const value = useMemo(() => ({ mode, resolved, isDark: resolved === 'dark', setMode: changeMode, toggle }), [mode, resolved, changeMode, toggle])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>')
  return ctx
}
