import React, { useState } from 'react'
import { X, Plus } from 'lucide-react'

const AVAILABLE_MODULES = [
  'Users & Analytics',
  'Pages & Routes',
  'API Keys & Gateway',
  'Order Queue',
  'OpenSEO',
  'Voice Studio',
]

export default function AddPanelModal({ isOpen, onClose, onAddPanel }) {
  const [name, setName] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [domain, setDomain] = useState('')
  const [localUrl, setLocalUrl] = useState('http://localhost:4000')
  const [stack, setStack] = useState('Next.js · Tailwind')
  const [modules, setModules] = useState(['Users & Analytics', 'OpenSEO'])

  if (!isOpen) return null

  function toggleModule(mod) {
    setModules((prev) =>
      prev.includes(mod) ? prev.filter((item) => item !== mod) : [...prev, mod]
    )
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return

    const cleanSlug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

    onAddPanel({
      id: `${cleanSlug || 'panel'}-${Date.now()}`,
      name: name.trim(),
      subtitle: subtitle.trim() || domain.trim() || `${cleanSlug}.founderteam.site`,
      domain: domain.trim() || `https://${cleanSlug}.founderteam.site`,
      localUrl: localUrl.trim() || 'http://localhost:4000',
      stack: stack.trim() || 'Web App',
      folder: cleanSlug || 'custom-site',
      type: 'custom',
      maintenance: false,
      modules: modules.length > 0 ? modules : ['Users & Analytics'],
    })

    setName('')
    setSubtitle('')
    setDomain('')
    setLocalUrl('http://localhost:4000')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div
        className="w-full max-w-lg rounded-xl border border-border-strong bg-bg-card p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-panel-title"
      >
        <div className="flex items-center justify-between border-b border-border-subtle pb-4">
          <div>
            <h2 id="add-panel-title" className="text-lg font-semibold text-text-primary">
              Add website admin panel
            </h2>
            <p className="text-sm text-text-secondary">
              Register a new site or subdomain in the sidebar.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-text-secondary hover:bg-bg-hover hover:text-text-primary"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Panel name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Creator AI"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Domain or subdomain
              </label>
              <input
                type="text"
                placeholder="creator.founderteam.site"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Production URL
              </label>
              <input
                type="url"
                placeholder="https://creator.founderteam.site"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Local dev / health URL
              </label>
              <input
                type="url"
                value={localUrl}
                onChange={(e) => setLocalUrl(e.target.value)}
                className="w-full rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Tech stack
            </label>
            <input
              type="text"
              value={stack}
              onChange={(e) => setStack(e.target.value)}
              className="w-full rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-2 text-xs font-medium text-text-secondary">Enabled modules</div>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_MODULES.map((mod) => {
                const active = modules.includes(mod)
                return (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => toggleModule(mod)}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-control ${
                      active
                        ? 'border-accent/40 bg-accent-subtle text-accent'
                        : 'border-border-subtle bg-bg text-text-secondary hover:border-border-strong'
                    }`}
                  >
                    {mod}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-border-strong px-4 py-2 text-sm font-medium text-text-secondary hover:bg-bg-hover hover:text-text-primary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Create panel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
