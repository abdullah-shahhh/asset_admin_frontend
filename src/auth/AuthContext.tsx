import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi, tokenStore, type SessionUser } from '../lib/api'

interface AuthContextValue {
  user: SessionUser | null
  isAuthenticated: boolean
  hasPermission: (key: string) => boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(() => tokenStore.getUser())

  useEffect(() => tokenStore.subscribe(() => setUser(tokenStore.getUser())), [])

  const login = useCallback(async (email: string, password: string) => {
    await authApi.login(email, password)
  }, [])

  const logout = useCallback(() => {
    authApi.logout().catch(() => {})
  }, [])

  const hasPermission = useCallback(
    (key: string) => !!user && (user.isSuperAdmin || user.permissions.includes(key)),
    [user],
  )

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: !!user, hasPermission, login, logout }),
    [user, hasPermission, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
