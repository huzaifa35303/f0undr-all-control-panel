import React, { useState } from 'react'
import { Lock, Mail, Eye, EyeOff, ShieldCheck } from 'lucide-react'

const OWNER_EMAIL = 'huzaifa.founder@gmail.com'
const OWNER_PASS = '@huzaifa.founder@gmail.com'

export default function LoginGate({ controlUsers = [], onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const normalizedEmail = email.trim().toLowerCase()

    if (normalizedEmail === OWNER_EMAIL && password === OWNER_PASS) {
      setError('')
      onLogin({ email: OWNER_EMAIL, name: 'M. Huzaifa', role: 'Owner' })
      return
    }

    const matchedUser = controlUsers.find(
      (u) => u.active !== false && u.email.toLowerCase() === normalizedEmail && u.password === password
    )

    if (matchedUser) {
      setError('')
      onLogin({
        email: matchedUser.email,
        name: matchedUser.name,
        role: matchedUser.role || 'Admin',
      })
      return
    }

    setError('Invalid email or password.')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 text-text-primary">
      <div className="w-full max-w-md rounded-2xl border border-border-strong bg-bg-card p-8 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/40 bg-accent-subtle font-mono text-base font-bold text-accent">
            f0
          </div>
          <div>
            <h1 className="text-lg font-semibold text-text-primary">f0undr Control</h1>
            <p className="text-xs text-text-muted">controlpanel.f0undrteam.site</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="huzaifa.founder@gmail.com"
                className="w-full rounded-lg border border-border-strong bg-bg py-2.5 pl-10 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-lg border border-border-strong bg-bg py-2.5 pl-10 pr-10 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-status-err/30 bg-status-err/10 px-3 py-2 text-xs text-status-err">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent py-2.5 text-sm font-semibold text-bg hover:opacity-90 transition-control"
          >
            <ShieldCheck className="h-4 w-4" />
            Sign in to Control Panel
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-text-muted">
          Session stays active for 30 days before requiring re-authentication.
        </p>
      </div>
    </div>
  )
}
