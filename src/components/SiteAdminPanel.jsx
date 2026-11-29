import React, { useState } from 'react'
import {
  ExternalLink,
  RefreshCw,
  Power,
  KeyRound,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Globe,
  ShoppingBag,
  Bot,
  Layers,
  ShieldBan,
} from 'lucide-react'
import BlocklistSection from './BlocklistSection.jsx'

function OrderStatusSelect({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-md border border-border-strong bg-bg px-2.5 py-1 text-xs font-medium text-text-primary focus:border-accent focus:outline-none"
    >
      <option value="New">New</option>
      <option value="In Review">In Review</option>
      <option value="Active">Active</option>
      <option value="Completed">Completed</option>
    </select>
  )
}

export default function SiteAdminPanel({
  panel,
  panels,
  blocklist,
  onToggleMaintenance,
  onDeletePanel,
  mainPages,
  onTogglePagePublished,
  aiKeys,
  onCreateAiKey,
  onRevokeAiKey,
  orders,
  onUpdateOrderStatus,
  events,
  onBlockEntity,
  onUnblockEntity,
  onPreviewLockout,
}) {
  const [healthStatus, setHealthStatus] = useState(null)
  const [probing, setProbing] = useState(false)
  const [newKeyLabel, setNewKeyLabel] = useState('')
  const [rateLimit, setRateLimit] = useState(60)
  const [seoTitle, setSeoTitle] = useState('f0undr — Engineering, AI & Digital Systems')

  const siteEvents = events.filter((e) => e.siteId === panel.id)

  async function handleCheckHealth() {
    setProbing(true)
    const targetUrl =
      panel.type === 'ai' ? `${panel.localUrl.replace(/\/$/, '')}/api/health` : panel.localUrl
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 2500)
      const res = await fetch(targetUrl, { signal: controller.signal, mode: 'no-cors' })
      clearTimeout(timer)
      setHealthStatus({
        ok: true,
        detail: `Reachable at ${targetUrl} (status ${res.status || 'opaque'})`,
      })
    } catch {
      setHealthStatus({
        ok: false,
        detail: `Local server not responding at ${targetUrl}. Start its dev server to probe live.`,
      })
    } finally {
      setProbing(false)
    }
  }

  function handleAddKey(e) {
    e.preventDefault()
    if (!newKeyLabel.trim()) return
    onCreateAiKey(newKeyLabel.trim())
    setNewKeyLabel('')
  }

  const HeaderIcon =
    panel.type === 'ai'
      ? Bot
      : panel.type === 'order'
      ? ShoppingBag
      : panel.type === 'main'
      ? Globe
      : Layers

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border border-border-subtle bg-bg-card p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent-subtle text-accent">
            <HeaderIcon className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-semibold text-text-primary">{panel.name}</h1>
              <span className="rounded-md border border-border-subtle bg-bg px-2 py-0.5 font-mono text-xs text-text-secondary">
                {panel.stack}
              </span>
              {panel.maintenance && (
                <span className="rounded-md bg-status-warn/15 px-2 py-0.5 text-xs font-medium text-status-warn">
                  Maintenance mode
                </span>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-text-muted">
              <span>{panel.subtitle}</span>
              <span>Workspace: {panel.folder}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCheckHealth}
            disabled={probing}
            className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-bg px-3 py-2 text-xs font-medium text-text-primary hover:bg-bg-hover transition-control disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${probing ? 'animate-spin' : ''}`} />
            Probe endpoint
          </button>

          <button
            type="button"
            onClick={() => onToggleMaintenance(panel.id)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-control ${
              panel.maintenance
                ? 'border-status-ok/40 bg-status-ok/15 text-status-ok'
                : 'border-border-strong bg-bg text-text-secondary hover:text-text-primary'
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            {panel.maintenance ? 'Resume site' : 'Pause site'}
          </button>

          <a
            href={panel.domain}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-bg hover:opacity-90 transition-control"
          >
            Open site
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          {panel.type === 'custom' && (
            <button
              type="button"
              onClick={() => onDeletePanel(panel.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-status-err/40 bg-status-err/10 px-3 py-2 text-xs font-medium text-status-err hover:bg-status-err/20 transition-control"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          )}
        </div>
      </div>

      {healthStatus && (
        <div
          className={`flex items-center gap-2.5 rounded-lg border px-4 py-3 text-xs ${
            healthStatus.ok
              ? 'border-status-ok/30 bg-status-ok/10 text-status-ok'
              : 'border-status-warn/30 bg-status-warn/10 text-status-warn'
          }`}
        >
          {healthStatus.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          )}
          <span>{healthStatus.detail}</span>
        </div>
      )}

      {panel.type === 'main' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="rounded-xl border border-border-subtle bg-bg-card xl:col-span-2">
            <div className="border-b border-border-subtle px-5 py-4">
              <h2 className="text-base font-semibold text-text-primary">
                Routes &amp; OpenSEO status
              </h2>
              <p className="text-xs text-text-secondary">
                Control published pages in Main Web (Next.js App Router).
              </p>
            </div>
            <div className="divide-y divide-border-subtle">
              {mainPages.map((page) => (
                <div
                  key={page.route}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-accent">{page.route}</span>
                      <span className="text-sm font-medium text-text-primary">{page.title}</span>
                    </div>
                    <div className="mt-0.5 text-xs text-text-muted">
                      OpenSEO: {page.seoScore} · Updated {page.updated}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTogglePagePublished(page.route)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-control ${
                      page.published
                        ? 'border-status-ok/30 bg-status-ok/15 text-status-ok'
                        : 'border-border-strong bg-bg text-text-muted'
                    }`}
                  >
                    {page.published ? 'Published' : 'Draft'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-border-subtle bg-bg-card p-5">
            <h2 className="text-base font-semibold text-text-primary">Site metadata</h2>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Global title template
              </label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="w-full rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
            </div>
            <div className="rounded-lg border border-border-subtle bg-bg p-3.5 text-xs text-text-secondary">
              <div className="font-medium text-text-primary">Active modules</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {panel.modules.map((m) => (
                  <span key={m} className="rounded bg-bg-card px-2 py-1 text-text-secondary">
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {panel.type === 'ai' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="rounded-xl border border-border-subtle bg-bg-card xl:col-span-2">
            <div className="flex flex-col gap-3 border-b border-border-subtle px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-text-primary">
                  Founder AI API keys
                </h2>
                <p className="text-xs text-text-secondary">
                  Manages keys for /v1/chat/completions and /api/chat (verdant-1).
                </p>
              </div>
              <form onSubmit={handleAddKey} className="flex items-center gap-2">
                <input
                  type="text"
                  value={newKeyLabel}
                  onChange={(e) => setNewKeyLabel(e.target.value)}
                  placeholder="New key label..."
                  className="rounded-lg border border-border-strong bg-bg px-3 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-bg hover:opacity-90"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Generate
                </button>
              </form>
            </div>

            <div className="divide-y divide-border-subtle">
              {aiKeys.map((k) => (
                <div
                  key={k.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="flex items-center gap-3">
                    <KeyRound className="h-4 w-4 text-accent" />
                    <div>
                      <div className="text-sm font-medium text-text-primary">{k.label}</div>
                      <div className="font-mono text-xs text-text-muted">
                        {k.prefix} · scope: {k.scope}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-medium ${
                        k.active
                          ? 'bg-status-ok/15 text-status-ok'
                          : 'bg-status-err/15 text-status-err'
                      }`}
                    >
                      {k.active ? 'Active' : 'Revoked'}
                    </span>
                    {k.active && (
                      <button
                        type="button"
                        onClick={() => onRevokeAiKey(k.id)}
                        className="rounded-md border border-border-strong px-2.5 py-1 text-xs text-text-secondary hover:border-status-err/50 hover:text-status-err"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-border-subtle bg-bg-card p-5">
            <h2 className="text-base font-semibold text-text-primary">Engine &amp; rate limits</h2>
            <div>
              <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-text-secondary">
                <span>Requests per minute / IP</span>
                <span className="font-mono text-accent">{rateLimit} req/m</span>
              </label>
              <input
                type="range"
                min="20"
                max="240"
                step="10"
                value={rateLimit}
                onChange={(e) => setRateLimit(Number(e.target.value))}
                className="w-full accent-[var(--color-accent)]"
              />
            </div>
            <div className="space-y-2 rounded-lg border border-border-subtle bg-bg p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-text-muted">Active model</span>
                <span className="font-mono text-text-primary">verdant-1</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Chat endpoint</span>
                <span className="font-mono text-text-primary">/v1/chat/completions</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Health check</span>
                <span className="font-mono text-text-primary">/api/health</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {panel.type === 'order' && (
        <div className="rounded-xl border border-border-subtle bg-bg-card">
          <div className="border-b border-border-subtle px-5 py-4">
            <h2 className="text-base font-semibold text-text-primary">
              Incoming project orders
            </h2>
            <p className="text-xs text-text-secondary">
              Submissions from order.founderteam.site with multi-currency budgets.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-xs text-text-muted">
                  <th className="px-5 py-3 font-medium">Order ID</th>
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium">Service</th>
                  <th className="px-5 py-3 font-medium">Budget</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Received</th>
                  <th className="px-5 py-3 font-medium text-right">Security</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-bg-hover/60 transition-control">
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-accent">
                      {ord.id}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <div className="font-medium text-text-primary">{ord.client}</div>
                      <div className="text-xs text-text-muted">{ord.contact}</div>
                    </td>
                    <td className="px-5 py-3.5 text-text-primary">{ord.service}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-text-primary">
                      {ord.budget}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <OrderStatusSelect
                        value={ord.status}
                        onChange={(next) => onUpdateOrderStatus(ord.id, next)}
                      />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-text-muted">
                      {ord.time}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          onBlockEntity({
                            value: ord.contact.replace(/^discord:\s*/i, ''),
                            type: ord.contact.includes('@') ? 'email' : 'ip',
                            sites: ['all'],
                            reason: `Blocked from Founder Order (${ord.id})`,
                            blockedBy: '1-Click',
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-status-err/30 bg-status-err/10 px-2.5 py-1 text-xs font-medium text-status-err hover:bg-status-err/20 transition-control"
                      >
                        <ShieldBan className="h-3 w-3" />
                        Block all
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {panel.type === 'custom' && (
        <div className="rounded-xl border border-border-subtle bg-bg-card p-5">
          <h2 className="text-base font-semibold text-text-primary">Custom panel modules</h2>
          <p className="mt-1 text-xs text-text-secondary">
            Active modules configured for {panel.name} ({panel.domain}).
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {panel.modules.map((mod) => (
              <div
                key={mod}
                className="flex items-center justify-between rounded-lg border border-border-subtle bg-bg px-4 py-3"
              >
                <span className="text-sm font-medium text-text-primary">{mod}</span>
                <span className="rounded bg-status-ok/15 px-2 py-0.5 text-xs text-status-ok">
                  Enabled
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <BlocklistSection
        panels={panels}
        blocklist={blocklist}
        currentSiteId={panel.id}
        onBlockEntity={onBlockEntity}
        onUnblockEntity={onUnblockEntity}
        onPreviewLockout={onPreviewLockout}
      />

      <div className="rounded-xl border border-border-subtle bg-bg-card">
        <div className="border-b border-border-subtle px-5 py-4">
          <h2 className="text-base font-semibold text-text-primary">
            Recent activity on {panel.name}
          </h2>
        </div>
        <div className="divide-y divide-border-subtle">
          {siteEvents.length === 0 ? (
            <div className="px-5 py-6 text-sm text-text-muted">
              No events recorded for this panel yet.
            </div>
          ) : (
            siteEvents.map((evt) => (
              <div
                key={evt.id}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm"
              >
                <div>
                  <span className="font-mono text-xs text-accent">{evt.visitor}</span>
                  <span className="mx-2 text-text-muted">/</span>
                  <span className="text-text-primary">{evt.action}</span>
                </div>
                <span className="text-xs text-text-muted">{evt.timestamp}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
