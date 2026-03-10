import { Link } from '@tanstack/react-router'
import { useAuth } from '@/app/auth/AuthContext'

export function Layout({ children }: { children: React.ReactNode }) {
  const auth = useAuth()

  return (
    <div className="appShell">
      <header className="topBar">
        <div className="topBarInner">
          <Link to="/" className="brand">
            Shopi
          </Link>

          <div className="topBarActions">
            {auth.isAuthed ? (
              <>
                <span className="muted">{auth.user?.email ?? 'Logged in'}</span>
                <button
                  className="button buttonSecondary"
                  onClick={() => auth.clearSession()}
                >
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="button buttonPrimary">
                Login
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="container">{children}</main>
    </div>
  )
}
