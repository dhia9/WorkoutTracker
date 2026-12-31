
import './index.css'
import { useState, useEffect } from 'react'
import { createClient, type User } from '@supabase/supabase-js'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
)

const gymImage =
  'https://images.unsplash.com/photo-1709315957145-a4bad1feef28?auto=format&fit=crop&w=1000&q=85'

export default function App() {
  const [email, setEmail] = useState('')
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [emailSent, setEmailSent] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    const checkSession = async () => {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession()

      if (error) setAuthError(error.message)
      setUser(session?.user ?? null)
      setCheckingSession(false)
    }

    checkSession()

    return () => subscription.unsubscribe()
  }, [])

  const handleLogin = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()
    setLoading(true)
    setAuthError(null)

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: window.location.origin,
        },
      })

      if (error) {
        setAuthError(error.message)
      } else {
        setEmailSent(true)
      }
    } catch {
      setAuthError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      setAuthError(error.message)
    } else {
      setUser(null)
      setEmailSent(false)
    }
  }

  if (checkingSession) {
    return (
      <main className="page">
        <div className="loading">Loading FORGE...</div>
      </main>
    )
  }

  if (user) {
    return (
      <main className="page">
        <div className="app-container">
          <header className="topbar">
            <div className="brand">
              <div className="brand-icon">✦</div>
              <span>FORGE</span>
            </div>
            <span className="topbar-label">WORKOUT TRACKER</span>
          </header>

          <section className="account-card">
            <div className="success-icon">✓</div>
            <span className="eyebrow">YOUR ACCOUNT</span>
            <h1>Welcome back.</h1>
            <p>You are signed in as {user.email}</p>
            <button className="primary-button" onClick={handleLogout}>
              Sign out <span>→</span>
            </button>
            {authError && <p className="error">{authError}</p>}
          </section>
        </div>
      </main>
    )
  }

  return (
    <main className="page">
      <div className="app-container">

        {/* Header */}
        <header className="topbar">
          <div className="brand">
            <div className="brand-icon">✦</div>
            <span>FORGE</span>
          </div>
          <span className="topbar-label">WORKOUT TRACKER</span>
        </header>

        {/* Hero section */}
        <section className="hero-grid">

          <div className="goal-card">
            <span className="eyebrow">YOUR GOAL</span>
            <h1>Stronger.</h1>
            <p>One session at a time.</p>
            <div className="goal-decoration">✳</div>
          </div>

          <div className="photo-card">
            <img
              src={gymImage}
              alt="Athlete lifting a barbell in a dark gym"
            />
            <div className="photo-overlay">
              <span>DISCIPLINE</span>
              <span>•</span>
              <span>PROGRESS</span>
            </div>
          </div>

        </section>

        {/* Authentication */}
        <section className="auth-card">
          <div className="form-heading">
            <span className="eyebrow">WELCOME TO FORGE</span>
            <h2>Welcome back.</h2>
            <p>Sign in to continue your progress.</p>
          </div>

          {emailSent ? (
            <div className="email-success">
              <div className="mail-icon">✉</div>
              <h3>Check your inbox.</h3>
              <p>We've sent a sign-in link to:</p>
              <strong>{email}</strong>
              <p className="small-text">
                Click the link in your email to access your account.
                Check your spam folder if you don't see it.
              </p>
              <button
                className="secondary-button"
                onClick={() => setEmailSent(false)}
              >
                ← Back to login
              </button>
            </div>
          ) : (
            <form onSubmit={handleLogin}>
              <label htmlFor="email">EMAIL ADDRESS</label>

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />

              {authError && <p className="error">{authError}</p>}

              <button
                className="primary-button"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Sending link...' : 'Send magic link'}
                {!loading && <span>→</span>}
              </button>

              <p className="security-note">
                <span>✦</span> Secure passwordless authentication
              </p>
            </form>
          )}
        </section>

        {/* Footer */}
        <footer className="footer">
          TRACK YOUR TRAINING. BUILD YOUR STRENGTH.
        </footer>

        <p className="photo-credit">
          Gym photograph by Victor Freitas · <a href="https://unsplash.com/photos/uJxjimIRKlk" target="_blank" rel="noreferrer">Unsplash</a>
        </p>

      </div>
    </main>
  )
}
