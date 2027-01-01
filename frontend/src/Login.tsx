
import { useState } from 'react'
import { useAuth } from './AuthContext'
import './Login.css'
import ThemeToggle, { type Theme } from './ThemeToggle'

type LoginProps = {
  theme: Theme
  onToggleTheme: () => void
}

export default function Login({ theme, onToggleTheme }: LoginProps) {
  const { signIn } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await signIn(email, password)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Login failed. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="login-container">
      <section className="login-card">
        <div className="login-theme-row">
          <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
        </div>
        <h1>
          <img
            src="/assets/kurch-logo.png"
            alt="KnowYourChow (KURCH)"
            className="login-logo"
          />
        </h1>
        <p>Food Traceability Platform</p>

        <h2>Operator Login</h2>
        <p>Sign in to manage food batches and supply-chain records.</p>

        <form onSubmit={handleSubmit}>
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              placeholder="Enter your email"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              placeholder="Enter your password"
              required
            />
          </label>

          {error && <p role="alert" className="login-error">{error}</p>}

          <button type="submit" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </section>
    </main>
  )
}
