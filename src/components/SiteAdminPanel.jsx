import LiveFeed from './LiveFeed.jsx'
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
  ShieldBan,
  Users,
  Cpu,
} from 'lucide-react'
import { getPanelIcon } from './panelIcons.js'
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

const RESTRICTION_OPTIONS = [
  'Full Access',
  'Read-Only Drive',
  'AI Rate-Limited',
  'No Orders',
  'Suspended',
]

export default function SiteAdminPanel({
  live,
  panel,
  panels,
  blocklist,
  subscribers = [],
  teamMembers = [],
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  driveFiles = [],
  onAddDriveFile,
  onUpdateDriveAccess,
  onDeleteDriveFile,
  accounts = [],
  onAddAccount,
  onToggleAccountRestriction,
  onDeleteAccount,
  onSaveSettings,
  onToggleMaintenance,
  onDeletePanel,
  aiKeys,
  onCreateAiKey,
  onRevokeAiKey,
  orders,
  onUpdateOrderStatus,
  events,
  onClearLogs,
  onRemoveEvent,
  onBlockEntity,
  onUnblockEntity,
  onPreviewLockout,
}) {
  const [healthStatus, setHealthStatus] = useState(null)
  const [probing, setProbing] = useState(false)
  const [newKeyLabel, setNewKeyLabel] = useState('')
  const [rateLimit, setRateLimit] = useState(panel.rateLimit ?? 60)

  const [heroHeadline, setHeroHeadline] = useState(
    panel.heroHeadline ?? ''
  )
  const [memberName, setMemberName] = useState('')
  const [memberRole, setMemberRole] = useState('')

  const [aiId, setAiId] = useState(panel.aiId ?? '')
  const [aiModel, setAiModel] = useState(panel.aiModel ?? 'verdant-1')

  const [fileName, setFileName] = useState('')
  const [fileAccess, setFileAccess] = useState('Accounts Only')

  const [accName, setAccName] = useState('')
  const [accEmail, setAccEmail] = useState('')
  const [accPass, setAccPass] = useState('')
  const [accRole, setAccRole] = useState('Member')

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

  const HeaderIcon = getPanelIcon(panel.type)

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

      {live && ['drive','accounts'].includes(panel.type) && <LiveFeed source={panel.type} />}
      <p className="text-xs text-text-secondary">Workspace records below are maintained separately from connected services.</p>
      {panel.type === 'main' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="rounded-xl border border-border-subtle bg-bg-card xl:col-span-2">
            <div className="flex flex-col gap-3 border-b border-border-subtle px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-accent" />
                <h2 className="text-base font-semibold text-text-primary">
                  Team members &amp; names
                </h2>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!memberName.trim()) return
                  onAddMember({
                    id: `tm-${Date.now()}`,
                    name: memberName.trim(),
                    role: memberRole.trim() || 'Engineer',
                    handle: `@${memberName.trim().toLowerCase().replace(/\s+/g, '')}`,
                    active: true,
                  })
                  setMemberName('')
                  setMemberRole('')
                }}
                className="flex flex-wrap items-center gap-2"
              >
                <input
                  type="text"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="Member name..."
                  className="rounded-lg border border-border-strong bg-bg px-3 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
                />
                <input
                  type="text"
                  value={memberRole}
                  onChange={(e) => setMemberRole(e.target.value)}
                  placeholder="Role..."
                  className="rounded-lg border border-border-strong bg-bg px-3 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-bg hover:opacity-90"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>
            </div>

            <div className="divide-y divide-border-subtle">
              {teamMembers.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="flex flex-1 flex-wrap items-center gap-3">
                    <input
                      type="text"
                      value={m.name}
                      onChange={(e) => onUpdateMember(m.id, { name: e.target.value })}
                      aria-label="Member name"
                      className="rounded-md border border-border-strong bg-bg px-2.5 py-1 text-sm font-medium text-text-primary focus:border-accent focus:outline-none"
                    />
                    <input
                      type="text"
                      value={m.role}
                      onChange={(e) => onUpdateMember(m.id, { role: e.target.value })}
                      aria-label="Member role"
                      className="rounded-md border border-border-subtle bg-bg px-2.5 py-1 text-xs text-text-secondary focus:border-accent focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteMember(m.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-status-err/30 bg-status-err/10 px-2.5 py-1 text-xs text-status-err hover:bg-status-err/20 transition-control"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-border-subtle bg-bg-card p-5">
            <h2 className="text-base font-semibold text-text-primary">Main site content</h2>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Hero headline
              </label>
              <textarea
                rows={3}
                value={heroHeadline}
                onChange={(e) => setHeroHeadline(e.target.value)}
                className="w-full rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
              />
              <button type="button" className="mt-3 text-sm text-accent" onClick={() => onSaveSettings({ heroHeadline })}>Save to dashboard</button>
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
                  AI key references
                </h2>
                <p className="text-xs text-text-secondary">
                  Tracks references only. Issue credentials in the AI service.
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
                  Add reference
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
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-accent" />
              <h2 className="text-base font-semibold text-text-primary">AI ID &amp; Model</h2>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                AI ID (ai.f0undrteam.site)
              </label>
              <input
                type="text"
                value={aiId}
                onChange={(e) => setAiId(e.target.value)}
                className="w-full rounded-lg border border-border-strong bg-bg px-3 py-2 font-mono text-xs text-text-primary focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Active AI Model
              </label>
              <select
                value={aiModel}
                onChange={(e) => setAiModel(e.target.value)}
                className="w-full rounded-lg border border-border-strong bg-bg px-3 py-2 font-mono text-xs text-text-primary focus:border-accent focus:outline-none"
              >
                <option value="verdant-1">verdant-1 (Earth &amp; Search)</option>
                <option value="kortex-1">kortex-1 (Deep Reasoning)</option>
                <option value="aura-1">aura-1 (Voice &amp; Chat)</option>
              </select>
            </div>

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
              <button type="button" className="mt-3 text-sm text-accent" onClick={() => onSaveSettings({ rateLimit, aiId, aiModel })}>Save to dashboard</button>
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
              Submissions from order.f0undrteam.site with multi-currency budgets.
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
                            reason: `Blocked from f0undr Order (${ord.id})`,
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

      {panel.type === 'drive' && (
        <div className="rounded-xl border border-border-subtle bg-bg-card">
          <div className="flex flex-col gap-3 border-b border-border-subtle px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-text-primary">
                f0undr Drive files &amp; access
              </h2>
              <p className="text-xs text-text-secondary">
                Manage files hosted on drive.f0undrteam.site and who can download them.
              </p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!fileName.trim()) return
                onAddDriveFile({
                  id: `drv-${Date.now()}`,
                  name: fileName.trim(),
                  size: 'New',
                  access: fileAccess,
                  updated: new Date().toISOString().slice(0, 10),
                })
                setFileName('')
              }}
              className="flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="File or folder name..."
                className="rounded-lg border border-border-strong bg-bg px-3 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
              />
              <select
                value={fileAccess}
                onChange={(e) => setFileAccess(e.target.value)}
                className="rounded-lg border border-border-strong bg-bg px-2.5 py-1.5 text-xs text-text-primary focus:border-accent focus:outline-none"
              >
                <option value="Public">Public</option>
                <option value="Accounts Only">Accounts Only</option>
                <option value="Restricted">Restricted</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-bg hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" />
                Add file
              </button>
            </form>
          </div>

          <div className="divide-y divide-border-subtle">
            {driveFiles.map((file) => (
              <div
                key={file.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
              >
                <div>
                  <div className="font-mono text-sm font-medium text-text-primary">{file.name}</div>
                  <div className="text-xs text-text-muted">
                    {file.size} · Updated {file.updated}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={file.access}
                    onChange={(e) => onUpdateDriveAccess(file.id, e.target.value)}
                    className="rounded-md border border-border-strong bg-bg px-2.5 py-1 text-xs text-text-primary focus:border-accent focus:outline-none"
                  >
                    <option value="Public">Public</option>
                    <option value="Accounts Only">Accounts Only</option>
                    <option value="Restricted">Restricted</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => onDeleteDriveFile(file.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-status-err/30 bg-status-err/10 px-2.5 py-1 text-xs text-status-err hover:bg-status-err/20 transition-control"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!live && panel.type === 'accounts' && (
        <div className="rounded-xl border border-border-subtle bg-bg-card">
          <div className="border-b border-border-subtle px-5 py-4">
            <h2 className="text-base font-semibold text-text-primary">
              Local accounts &amp; restriction notes
            </h2>
            <p className="text-xs text-text-secondary">
              These records do not change access on connected sites.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!accEmail.trim() || !accPass) return
              onAddAccount({
                id: `acc-${Date.now()}`,
                name: accName.trim() || accEmail.split('@')[0],
                email: accEmail.trim().toLowerCase(),
                password: accPass,
                role: accRole,
                restrictions: ['Full Access'],
                suspended: false,
              })
              setAccName('')
              setAccEmail('')
              setAccPass('')
            }}
            className="grid grid-cols-1 gap-3 border-b border-border-subtle p-5 md:grid-cols-5"
          >
            <input
              type="text"
              value={accName}
              onChange={(e) => setAccName(e.target.value)}
              placeholder="Full name"
              className="rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
            <input
              type="email"
              required
              value={accEmail}
              onChange={(e) => setAccEmail(e.target.value)}
              placeholder="Email"
              className="rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
            <input
              type="password" minLength={12} maxLength={256}
              required
              value={accPass}
              onChange={(e) => setAccPass(e.target.value)}
              placeholder="Password"
              className="rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
            <select
              value={accRole}
              onChange={(e) => setAccRole(e.target.value)}
              className="rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
            >
              <option value="Owner">Owner</option>
              <option value="Admin">Admin</option>
              <option value="Member">Member</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg hover:opacity-90 transition-control"
            >
              <Plus className="h-4 w-4" />
              Create account
            </button>
          </form>

          <div className="divide-y divide-border-subtle">
            {accounts.map((acc) => (
              <div key={acc.id} className="space-y-3 px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-text-primary">{acc.name}</span>
                      <span className="rounded bg-bg px-2 py-0.5 text-xs text-text-secondary">
                        {acc.role}
                      </span>
                    </div>
                    <div className="font-mono text-xs text-text-muted">
                      {acc.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteAccount(acc.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-status-err/30 bg-status-err/10 px-2.5 py-1 text-xs text-status-err hover:bg-status-err/20 transition-control"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {RESTRICTION_OPTIONS.map((opt) => {
                    const active = acc.restrictions.includes(opt)
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => onToggleAccountRestriction(acc.id, opt)}
                        className={`rounded-md border px-2.5 py-1 text-xs transition-control ${
                          active
                            ? opt === 'Suspended'
                              ? 'border-status-err/40 bg-status-err/15 text-status-err'
                              : 'border-accent/40 bg-accent-subtle text-accent'
                            : 'border-border-subtle bg-bg text-text-muted hover:text-text-primary'
                        }`}
                      >
                        {opt}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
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
            Subscribers &amp; visitor mail ({subscribers.length})
          </h2>
        </div>
        <div className="divide-y divide-border-subtle">
          {subscribers.length === 0 ? (
            <div className="px-5 py-6 text-sm text-text-muted">
              No subscribers captured yet.
            </div>
          ) : (
            subscribers.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm"
              >
                <div>
                  <div className="font-medium text-text-primary">{sub.email}</div>
                  <div className="text-xs text-text-muted">
                    <span className="font-mono text-accent">{sub.ip}</span> · {sub.location} · {sub.sourceSite}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onBlockEntity({
                        value: sub.email,
                        type: 'email',
                        sites: ['all'],
                        reason: `Blocked email from ${panel.name}`,
                        blockedBy: '1-Click',
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-status-err/30 bg-status-err/10 px-2.5 py-1 text-xs font-medium text-status-err hover:bg-status-err/20 transition-control"
                  >
                    <ShieldBan className="h-3 w-3" />
                    Block email
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onBlockEntity({
                        value: sub.ip,
                        type: 'ip',
                        sites: ['all'],
                        reason: `Blocked IP from ${panel.name}`,
                        blockedBy: '1-Click',
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-status-err/30 bg-status-err/10 px-2.5 py-1 text-xs font-medium text-status-err hover:bg-status-err/20 transition-control"
                  >
                    <ShieldBan className="h-3 w-3" />
                    Block IP
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border-subtle bg-bg-card">
        <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
          <h2 className="text-base font-semibold text-text-primary">
            Recent activity on {panel.name}
          </h2>
          {onClearLogs && (
            <button
              type="button"
              onClick={onClearLogs}
              className="inline-flex items-center gap-1.5 rounded-lg border border-status-err/30 bg-status-err/10 px-3 py-1.5 text-xs font-medium text-status-err hover:bg-status-err/20 transition-control"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete all logs
            </button>
          )}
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
                <div className="flex items-center gap-2.5">
                  <span className="text-xs text-text-muted">{evt.timestamp}</span>
                  {onRemoveEvent && (
                    <button
                      type="button"
                      onClick={() => onRemoveEvent(evt.id)}
                      className="rounded p-1 text-text-muted hover:text-status-err"
                      aria-label="Remove visitor activity"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
