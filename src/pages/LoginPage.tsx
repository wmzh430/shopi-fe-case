import { useApolloClient } from '@apollo/client'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { useAuth } from '@/app/auth/AuthContext'
import { CREATE_USER_V1, USER_LOGIN_V1 } from '@/graphql/mutations'

type LoginSearch = { redirect?: string }

export function LoginPage() {
  const auth = useAuth()
  const client = useApolloClient()
  const navigate = useNavigate()
  const search = useSearch({ strict: false }) as LoginSearch

  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canSubmit = useMemo(() => {
    if (!email.trim() || !password) return false
    if (mode === 'register' && password !== confirm) return false
    return true
  }, [email, password, confirm, mode])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!canSubmit) return

    setLoading(true)
    try {
      if (mode === 'login') {
        const res = await client.mutate({
          mutation: USER_LOGIN_V1,
          variables: { email: email.trim(), password },
        })

        const payload = (res.data as any)?.userLogin
        const token = payload?.token
        const user = payload?.user
        if (!token) throw new Error('Login succeeded but token was missing in the response.')
        auth.setSession(token, user ?? { email: email.trim() })
      } else {
        const res = await client.mutate({
          mutation: CREATE_USER_V1,
          variables: { email: email.trim(), password },
        })

        const payload = (res.data as any)?.createUser
        const token = payload?.token
        const user = payload?.user
        if (!token) throw new Error('Registration succeeded but token was missing in the response.')
        auth.setSession(token, user ?? { email: email.trim() })
      }

      // Redirect back to where the user came from.
      const to = search.redirect ? new URL(search.redirect).pathname : '/'
      await navigate({ to })
    } catch (err: any) {
      setError(err?.message ?? 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="authCard">
      <div className="tabs">
        <button
          className={mode === 'login' ? 'tab tabActive' : 'tab'}
          onClick={() => setMode('login')}
          type="button"
        >
          Sign in
        </button>
        <button
          className={mode === 'register' ? 'tab tabActive' : 'tab'}
          onClick={() => setMode('register')}
          type="button"
        >
          Register
        </button>
      </div>

      <form onSubmit={handleSubmit} className="authForm">
        <label className="field">
          <span className="label">Email</span>
          <input
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            type="email"
            autoComplete="email"
          />
        </label>

        <label className="field">
          <span className="label">Password</span>
          <input
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
        </label>

        {mode === 'register' ? (
          <label className="field">
            <span className="label">Confirm password</span>
            <input
              className="input"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              type="password"
              autoComplete="new-password"
            />
          </label>
        ) : null}

        {error ? <div className="error">{error}</div> : null}

        <button
          className="button buttonPrimary fullWidth"
          type="submit"
          disabled={!canSubmit || loading}
        >
          {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>

        <p className="muted small">
          Product detail pages are protected. Create an account or sign in to view product details
          and add reviews.
        </p>
      </form>
    </div>
  )
}
