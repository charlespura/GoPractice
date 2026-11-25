import { useEffect, useState, type FormEvent } from 'react'
import { api, type User } from './api'
import './App.css'

type Mode = 'login' | 'register'

const TOKEN_KEY = 'go-login-token'

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [checking, setChecking] = useState(true)

  // On load, check whether the saved token is still valid on the server.
  useEffect(() => {
    if (!token) {
      setChecking(false)
      return
    }
    api
      .me(token)
      .then(setUser)
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        setToken(null)
      })
      .finally(() => setChecking(false))
  }, [token])

  const handleAuth = (newToken: string, newUser: User) => {
    localStorage.setItem(TOKEN_KEY, newToken)
    setToken(newToken)
    setUser(newUser)
  }

  const handleLogout = async () => {
    if (token) await api.logout(token).catch(() => {})
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
  }

  if (checking) return <main className="container"><p>Loading…</p></main>

  return (
    <main className="container">
      {user ? <Dashboard user={user} onLogout={handleLogout} /> : <AuthForm onAuth={handleAuth} />}
    </main>
  )
}

function AuthForm({ onAuth }: { onAuth: (token: string, user: User) => void }) {
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const switchMode = (m: Mode) => {
    setMode(m)
    setError('')
    setPassword('')
    setConfirm('')
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (mode === 'register' && password !== confirm) {
      setError('Passwords do not match')
      return
    }
    setSubmitting(true)
    try {
      const res =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register(name, email, password)
      onAuth(res.token, res.user)
    } catch (err) {
      const msg = (err as Error).message
      setError(msg === 'Failed to fetch' ? 'Cannot reach the Go API. Is it running on :8081?' : msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="card auth">
      <div className="tabs">
        <button
          className={mode === 'login' ? 'tab active' : 'tab'}
          onClick={() => switchMode('login')}
        >
          Login
        </button>
        <button
          className={mode === 'register' ? 'tab active' : 'tab'}
          onClick={() => switchMode('register')}
        >
          Register
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {mode === 'register' && (
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
        )}
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={mode === 'register' ? 6 : undefined}
            required
          />
        </label>
        {mode === 'register' && (
          <label>
            Confirm password
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </label>
        )}

        {error && <p className="error">{error}</p>}

        <button type="submit" className="primary" disabled={submitting}>
          {submitting ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create account'}
        </button>
      </form>

      <p className="muted switch">
        {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
        <a href="#" onClick={(e) => { e.preventDefault(); switchMode(mode === 'login' ? 'register' : 'login') }}>
          {mode === 'login' ? 'Register' : 'Login'}
        </a>
      </p>
    </div>
  )
}

function Dashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  return (
    <div className="card">
      <h1>Welcome, {user.name}!</h1>
      <p className="muted">You are logged in.</p>
      <dl>
        <dt>ID</dt>
        <dd>{user.id}</dd>
        <dt>Email</dt>
        <dd>{user.email}</dd>
        <dt>Registered</dt>
        <dd>{new Date(user.createdAt).toLocaleString()}</dd>
      </dl>
      <button className="primary" onClick={onLogout}>Logout</button>
    </div>
  )
}

export default App
