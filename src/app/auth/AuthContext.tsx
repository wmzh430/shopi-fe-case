import React, { createContext, useContext, useMemo, useState } from 'react'

export type AuthUser = {
  id?: string
  email?: string
  name?: string
}

type AuthState = {
  token: string | null
  user: AuthUser | null
  isAuthed: boolean
  setSession: (token: string, user?: AuthUser | null) => void
  clearSession: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('auth_token'))
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem('auth_user')
    return raw ? (JSON.parse(raw) as AuthUser) : null
  })

  const value = useMemo<AuthState>(() => {
    return {
      token,
      user,
      isAuthed: Boolean(token),
      setSession: (nextToken, nextUser) => {
        localStorage.setItem('auth_token', nextToken)
        setToken(nextToken)

        if (nextUser) {
          localStorage.setItem('auth_user', JSON.stringify(nextUser))
          setUser(nextUser)
        }
      },
      clearSession: () => {
        localStorage.removeItem('auth_token')
        localStorage.removeItem('auth_user')
        setToken(null)
        setUser(null)
      },
    }
  }, [token, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
