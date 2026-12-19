import React, { useState } from 'react'
import { Crown, Plus, Trash2, ShieldCheck } from 'lucide-react'

export default function OwnerPanel({
  currentUser,
  controlUsers,
  onAddUser,
  onToggleUserActive,
  onDeleteUser,
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('Admin')

  function handleCreate(e) {
    e.preventDefault()
    if (!email.trim() || !password) return
    onAddUser({
      id: `cu-${Date.now()}`,
      name: name.trim() || email.split('@')[0],
      email: email.trim().toLowerCase(),
      password,
      role,
      active: true,
      createdAt: new Date().toISOString().slice(0, 10),
    })
    setName('')
    setEmail('')
    setPassword('')
  }


  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 rounded-xl border border-accent/30 bg-bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/40 bg-accent-subtle text-accent">
            <Crown className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-text-primary">Owner Panel</h1>
            <p className="text-xs text-text-secondary">
              Signed in as {currentUser?.email}.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-status-ok/30 bg-status-ok/15 px-3 py-1 text-xs font-medium text-status-ok">
          <ShieldCheck className="h-3.5 w-3.5" />
          12-hour sessions
        </span>
      </div>

      <div className="rounded-xl border border-border-subtle bg-bg-card">
        <div className="border-b border-border-subtle px-5 py-4">
          <h2 className="text-base font-semibold text-text-primary">
            Add control panel access
          </h2>
          <p className="text-xs text-text-secondary">
            Use a unique password with at least 12 characters.
          </p>
        </div>

        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 gap-3 border-b border-border-subtle p-5 md:grid-cols-5"
        >
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            className="rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
          <input
            type="password" minLength={12} maxLength={256}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
          >
            <option value="Owner">Owner</option>
            <option value="Admin">Admin</option>
            <option value="Editor">Editor</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg hover:opacity-90 transition-control"
          >
            <Plus className="h-4 w-4" />
            Grant access
          </button>
        </form>

        <div className="divide-y divide-border-subtle">


          {controlUsers.map(user => (
              <div
                key={user.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-text-primary">{user.name}</span>
                    <span className="rounded bg-bg px-2 py-0.5 text-xs text-text-secondary">
                      {user.role}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-3 font-mono text-xs text-text-muted">
                    <span>{user.email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleUserActive(user.id)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-control ${
                      user.active
                        ? 'border-status-ok/30 bg-status-ok/15 text-status-ok'
                        : 'border-border-strong bg-bg text-text-muted'
                    }`}
                  >
                    {user.active ? 'Active' : 'Disabled'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteUser(user.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-status-err/30 bg-status-err/10 px-2.5 py-1 text-xs text-status-err hover:bg-status-err/20 transition-control"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
          ))}
        </div>
      </div>
    </div>
  )
}
