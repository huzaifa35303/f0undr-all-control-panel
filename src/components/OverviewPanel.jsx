import React, { useState } from 'react'
import {
  ArrowUpRight,
  Search,
  ShieldBan,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import BlocklistSection from './BlocklistSection.jsx'

import { getPanelIcon } from './panelIcons.js'

function getCategoryStyle(category) {
  if (category === 'Order') return 'bg-status-ok/15 text-status-ok'
  if (category === 'Alert') return 'bg-status-err/15 text-status-err'
  if (category === 'AI Query') return 'bg-accent-subtle text-accent'
  if (category === 'SEO') return 'bg-status-warn/15 text-status-warn'
  return 'bg-bg-hover text-text-secondary'
}

export default function OverviewPanel({
  panels,
  events,
  blocklist,
  subscribers = [],
  onRefreshSubscribers,
  onClearLogs,
  onRemoveEvent,
  onSelectPanel,
  onBlockEntity,
  onUnblockEntity,
  onPreviewLockout,
}) {
  const [siteFilter, setSiteFilter] = useState('all')
  const [query, setQuery] = useState('')

  const filteredEvents = events.filter((evt) => {
    const matchesSite = siteFilter === 'all' || evt.siteId === siteFilter
    const q = query.trim().toLowerCase()
    const matchesQuery =
      !q ||
      evt.visitor.toLowerCase().includes(q) ||
      evt.action.toLowerCase().includes(q) ||
      evt.siteName.toLowerCase().includes(q) ||
      evt.location.toLowerCase().includes(q)
    return matchesSite && matchesQuery
  })

  return (
    <div className="space-y-8">
      <section aria-label="Configured websites">
        <h1 className="mb-4 text-xl font-semibold tracking-tight">Websites</h1>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {panels.map((panel) => {
            const Icon = getPanelIcon(panel.type)
            const siteEventsCount = events.filter((e) => e.siteId === panel.id).length
            return (
              <button
                key={panel.id}
                type="button"
                onClick={() => onSelectPanel(panel.id)}
                className="group flex flex-col justify-between rounded-xl border border-border-subtle bg-bg-card p-4 text-left hover:border-accent/50 hover:bg-bg-hover transition-control"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-strong bg-bg text-accent">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="font-semibold text-text-primary">{panel.name}</div>
                        <div className="text-xs text-text-muted">{panel.subtitle}</div>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-text-muted group-hover:text-accent transition-control" />
                  </div>


                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3 text-xs">
                  <span className="font-mono text-text-muted">{panel.stack}</span>
                  <span className={panel.maintenance ? 'text-status-warn' : 'text-status-ok'}>
                    {panel.maintenance ? 'Maintenance' : `${siteEventsCount} events`}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      <section className="rounded-xl border border-border-subtle bg-bg-card">
        <div className="flex flex-col gap-3 border-b border-border-subtle p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              Activity
            </h2>

          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter IP, site, action..."
                className="rounded-lg border border-border-strong bg-bg py-1.5 pl-8 pr-3 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
              />
            </div>

            <select
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value)}
              aria-label="Filter by website"
              className="rounded-lg border border-border-strong bg-bg px-3 py-1.5 text-xs text-text-primary focus:border-accent focus:outline-none"
            >
              <option value="all">All websites</option>
              {panels.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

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
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs text-text-muted">
                <th className="px-5 py-3 font-medium">Website</th>
                <th className="px-5 py-3 font-medium">Visitor / Origin</th>
                <th className="px-5 py-3 font-medium">What happened</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium text-right">Time</th>
                <th className="px-5 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-sm text-text-muted">
                    No matching visitor events.
                  </td>
                </tr>
              ) : (
                filteredEvents.map((evt) => (
                  <tr key={evt.id} className="hover:bg-bg-hover/60 transition-control">
                    <td className="whitespace-nowrap px-5 py-3.5 font-medium text-text-primary">
                      {evt.siteName}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <div className="font-mono text-xs text-text-primary">{evt.visitor}</div>
                      <div className="text-xs text-text-muted">{evt.location}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-text-primary">{evt.action}</div>
                      <div className="font-mono text-xs text-text-muted">{evt.path}</div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${getCategoryStyle(
                          evt.category
                        )}`}
                      >
                        {evt.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-text-muted">
                      {evt.timestamp}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onBlockEntity({
                              value: evt.visitor,
                              type: evt.visitor.includes('@') ? 'email' : 'ip',
                              sites: ['all'],
                              reason: `Blocked from ${evt.siteName} activity feed`,
                              blockedBy: '1-Click',
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-status-err/30 bg-status-err/10 px-2.5 py-1 text-xs font-medium text-status-err hover:bg-status-err/20 transition-control"
                        >
                          <ShieldBan className="h-3 w-3" />
                          Block all
                        </button>
                        {onRemoveEvent && (
                          <button
                            type="button"
                            onClick={() => onRemoveEvent(evt.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-border-strong px-2 py-1 text-xs text-text-secondary hover:border-status-err/40 hover:text-status-err transition-control"
                            aria-label="Remove visitor log"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <BlocklistSection
        panels={panels}
        blocklist={blocklist}
        onBlockEntity={onBlockEntity}
        onUnblockEntity={onUnblockEntity}
        onPreviewLockout={onPreviewLockout}
      />

      <section className="rounded-xl border border-border-subtle bg-bg-card">
        <div className="flex flex-col gap-3 border-b border-border-subtle p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              Subscribers
            </h2>
            <p className="text-xs text-text-secondary">
              Emails captured from Subscribe Us across all websites with IP, location, and 1-click blocking.
            </p>
          </div>
          {onRefreshSubscribers && (
            <button
              type="button"
              onClick={onRefreshSubscribers}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-bg px-3 py-1.5 text-xs font-medium text-text-primary hover:bg-bg-hover transition-control"
            >
              <RefreshCw className="h-3.5 w-3.5 text-accent" />
              Refresh
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs text-text-muted">
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">IP &amp; Location</th>
                <th className="px-5 py-3 font-medium">Source Website</th>
                <th className="px-5 py-3 font-medium">Subscribed</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {subscribers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-sm text-text-muted">
                    {onRefreshSubscribers ? 'No subscribers found.' : 'Switch to Live to load subscribers.'}
                  </td>
                </tr>
              ) : (
                subscribers.map((sub) => (
                  <tr key={sub.id} className="hover:bg-bg-hover/60 transition-control">
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-text-primary">{sub.email}</div>
                      <div className="max-w-xs truncate text-xs text-text-muted">{sub.userAgent}</div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <div className="font-mono text-xs text-accent">{sub.ip}</div>
                      <div className="text-xs text-text-muted">{sub.location}</div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-text-secondary">
                      {sub.sourceSite}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-text-muted">
                      {sub.createdAt}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onBlockEntity({
                              value: sub.email,
                              type: 'email',
                              sites: ['all'],
                              reason: `Blocked email from ${sub.sourceSite}`,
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
                              reason: `Blocked IP from ${sub.sourceSite}`,
                              blockedBy: '1-Click',
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-status-err/30 bg-status-err/10 px-2.5 py-1 text-xs font-medium text-status-err hover:bg-status-err/20 transition-control"
                        >
                          <ShieldBan className="h-3 w-3" />
                          Block IP
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
