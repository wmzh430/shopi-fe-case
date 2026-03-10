import type { AuthUser } from './auth/AuthContext'

export type AuthState = {
  token: string | null
  user: AuthUser | null
  isAuthed: boolean
  setSession: (token: string, user?: AuthUser | null) => void
  clearSession: () => void
}
