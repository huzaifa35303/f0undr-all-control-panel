import React, { useState } from 'react'
import { ShieldBan, Eye, Trash2, Terminal, Globe, Mail, Wifi, Phone } from 'lucide-react'

export default function BlocklistSection({
  panels,
  blocklist,
  currentSiteId = null,
  onBlockEntity,
  onUnblockEntity,
  onPreviewLockout,
}) {
  const [value, setValue] = useState('')
  const [reason, setReason] = useState('')
  const [scopeAll, setScopeAll] = useState(currentSiteId === null)
  const [showApiDocs, setShowApiDocs] = useState(false)

  const visibleRules = currentSiteId
    ? blocklist.filter(
        (rule) => rule.sites.includes('all') || rule.sites.includes(currentSiteId)
      )
    : blocklist

  function handleAdd(e) {
    e.preventDefault()
    const trimmed = value.trim()
    if (!trimmed) return

    const targetSites = scopeAll
      ? ['all']
      : currentSiteId
      ? [currentSiteId]
      : panels.map((p) => p.id)

    const digits = trimmed.replace(/\D/g, '')
    const detectedType = trimmed.includes('@')
      ? 'email'
      : !trimmed.includes('.') && digits.length >= 7
      ? 'phone'
      : 'ip'

    onBlockEntity({
      value: trimmed,
      type: detectedType,
      sites: targetSites,
      reason: reason.trim() || 'Blocked by administrator',
      blockedBy: 'Admin',
    })

    setValue('')
    setReason('')
  }

  function formatSiteLabels(sites) {
    if (sites.includes('all')) return 'All websites'
    return sites
      .map((id) => panels.find((p) => p.id === id)?.name || id)
      .join(', ')
  }

  return (
    <section className="rounded-xl border border-border-subtle bg-bg-card">
      <div className="flex flex-col gap-3 border-b border-border-subtle p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            IP, Email &amp; Phone Firewall
          </h2>
          <p className="text-xs text-text-secondary">
            Blocked visitors see the 3D &ldquo;You are blocked&rdquo; screen with their IP, email, or phone.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowApiDocs((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-bg px-3 py-1.5 text-xs font-medium text-text-secondary hover:text-text-primary transition-control"
          >
            <Terminal className="h-3.5 w-3.5 text-accent" />
            {showApiDocs ? 'Hide API' : 'Block via API'}
          </button>
          <button
            type="button"
            onClick={() =>
              onPreviewLockout({
                ipAddress: visibleRules.find((r) => r.type === 'ip')?.value || '182.185.14.92',
                email: visibleRules.find((r) => r.type === 'email')?.value || '',
                siteName:
                  currentSiteId
                    ? panels.find((p) => p.id === currentSiteId)?.name || 'founderteam.site'
                    : 'founderteam.site',
                reason:
                  visibleRules[0]?.reason || 'Access denied by f0undr Security Firewall',
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-status-err/40 bg-status-err/10 px-3 py-1.5 text-xs font-medium text-status-err hover:bg-status-err/20 transition-control"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview 3D lockout
          </button>
        </div>
      </div>

      {showApiDocs && (
        <div className="border-b border-border-subtle bg-bg p-5 text-xs">
          <div className="mb-2 font-medium text-text-primary">
            REST API for automated IP &amp; email blocking
          </div>
          <pre className="overflow-x-auto rounded-lg border border-border-subtle bg-bg-subtle p-3 font-mono text-text-secondary">
{`# Block IP or Email across all websites (or pass ["founder-ai", "founder-order"])
curl -X POST http://localhost:5175/api/blocklist/block \\
  -H "Content-Type: application/json" \\
  -d '{"value":"182.185.14.92","sites":["all"],"reason":"API abuse"}'

# Check if a visitor IP or email is blocked on a site
curl "http://localhost:5175/api/blocklist/check?ip=182.185.14.92&site=founderteam-main"`}
          </pre>
        </div>
      )}

      <form
        onSubmit={handleAdd}
        className="flex flex-col gap-3 border-b border-border-subtle p-5 lg:flex-row lg:items-center"
      >
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="IP address, email, or phone (+923001234567)..."
          className="flex-1 rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
        />
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason (optional)"
          className="flex-1 rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
        />

        {currentSiteId && (
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border-subtle bg-bg px-3 py-2 text-xs text-text-secondary">
            <input
              type="checkbox"
              checked={scopeAll}
              onChange={(e) => setScopeAll(e.target.checked)}
              className="accent-[var(--color-accent)]"
            />
            <span>All websites</span>
          </label>
        )}

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-status-err px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition-control"
        >
          <ShieldBan className="h-4 w-4" />
          {scopeAll || !currentSiteId ? 'Block on all sites' : 'Block on this site'}
        </button>
      </form>

      <div className="divide-y divide-border-subtle">
        {visibleRules.length === 0 ? (
          <div className="px-5 py-6 text-sm text-text-muted">
            No blocked IPs or emails for this scope.
          </div>
        ) : (
          visibleRules.map((rule) => (
            <div
              key={rule.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-status-err/30 bg-status-err/10 text-status-err">
                  {rule.type === 'email' ? (
                    <Mail className="h-4 w-4" />
                  ) : rule.type === 'phone' ? (
                    <Phone className="h-4 w-4" />
                  ) : (
                    <Wifi className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-medium text-text-primary">
                      {rule.value}
                    </span>
                    <span className="rounded bg-bg px-2 py-0.5 text-[11px] text-text-muted">
                      {rule.blockedBy}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-text-muted">
                    <span className="inline-flex items-center gap-1 text-text-secondary">
                      <Globe className="h-3 w-3" />
                      {formatSiteLabels(rule.sites)}
                    </span>
                    <span>{rule.reason}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onPreviewLockout({
                      ipAddress: rule.type === 'ip' ? rule.value : '182.185.14.92',
                      email: rule.type === 'email' ? rule.value : '',
                      phone: rule.type === 'phone' ? rule.value : '',
                      siteName: formatSiteLabels(rule.sites),
                      reason: rule.reason,
                    })
                  }
                  className="rounded-md border border-border-strong px-2.5 py-1 text-xs text-text-secondary hover:border-accent hover:text-accent transition-control"
                >
                  Test 3D UI
                </button>
                <button
                  type="button"
                  onClick={() => onUnblockEntity(rule.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-border-strong px-2.5 py-1 text-xs text-text-secondary hover:border-status-ok/50 hover:text-status-ok transition-control"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Unblock
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  )
}
