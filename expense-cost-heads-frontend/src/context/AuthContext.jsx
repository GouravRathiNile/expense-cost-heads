import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { defaultUserInfo, organizationList, CORPORATE_ORG_ID, login as loginApi } from '../services/Auth/auth'

const USER_KEY = 'baikalsphere.devUser'
const SESSION_KEY = 'baikalsphere.session' // '1' when logged in (localStorage = remember me, sessionStorage = this tab only)
const AuthContext = createContext(null)

const loadUser = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(USER_KEY))
    return saved ? { ...defaultUserInfo, ...saved } : defaultUserInfo
  } catch {
    return defaultUserInfo
  }
}
const hasSession = () => localStorage.getItem(SESSION_KEY) === '1' || sessionStorage.getItem(SESSION_KEY) === '1'

export function AuthProvider({ children }) {
  const [userInfo, setUserInfo] = useState(loadUser)
  const [isAuthenticated, setAuthenticated] = useState(hasSession)

  /** Dummy login. Throws on wrong credentials. TODO: API – store the real token here. */
  const login = useCallback(async ({ username, password, remember }) => {
    const user = await loginApi({ username, password })
    ;(remember ? localStorage : sessionStorage).setItem(SESSION_KEY, '1')
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    setUserInfo(user)
    setAuthenticated(true)
    return user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(USER_KEY)
    setUserInfo(defaultUserInfo)
    setAuthenticated(false)
  }, [])

  /** Merge a partial patch into userInfo (Profile → Developer options). */
  const updateUser = useCallback((patch) => {
    setUserInfo((prev) => {
      const next = { ...prev, ...patch }
      if (patch.OrganizationID !== undefined) {
        const org = organizationList.find((o) => String(o.OrganizationID) === String(patch.OrganizationID))
        if (org) next.Organization_name = org.Organization_name
      }
      localStorage.setItem(USER_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const resetUser = useCallback(() => {
    localStorage.removeItem(USER_KEY)
    setUserInfo(defaultUserInfo)
  }, [])

  const value = useMemo(
    () => ({
      userInfo,
      organizationList,
      isAuthenticated,
      isCorporate: String(userInfo.OrganizationID) === CORPORATE_ORG_ID,
      canShare: userInfo.IsCanShare === 1,
      login,
      logout,
      updateUser,
      resetUser,
    }),
    [userInfo, isAuthenticated, login, logout, updateUser, resetUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
