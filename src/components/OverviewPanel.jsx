import React, { useState } from 'react'
import {
  Globe,
  Bot,
  ShoppingBag,
  Layers,
  ArrowUpRight,
  Search,
  Activity,
  Plus,
  ShieldBan,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import BlocklistSection from './BlocklistSection.jsx'

function getSiteIcon(type) {
  if (type === 'ai') return Bot
  if (type === 'order') return ShoppingBag
  if (type === 'main') return Globe
  return Layers
}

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
  onOpenAddPanel,
  onRecordEvent,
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

  function handleSimulateVisit() {
    const target = panels[Math.floor(Math.random() * panels.length)]
    const samples = [
      { action: 'Opened pricing & scope calculator', path: '/order', category: 'Visit' },
      { action: 'POST /v1/chat/completions (verdant-1)', path: '/v1/chat/completions', category: 'AI Query' },
      { action: 'Submitted new order inquiry', path: '/#inquiry', category: 'Order' },
      { action: 'Crawled robots.txt and sitemap', path: '/sitemap.xml', category: 'SEO' },
    ]
    const pick = samples[Math.floor(Math.random() * samples.length)]
    onRecordEvent({
      id: `evt-${Date.now()}`,
      siteId: target.id,
      siteName: target.name,
      visitor: `192.168.${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 250)}`,
      location: 'Live Session',
      action: pick.action,
      path: pick.path,
      category: pick.category,
      timestamp: 'Just now',
    })
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
            Multi-site command center
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Select any website panel below or in the sidebar to manage its pages, APIs, orders, and visitors.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSimulateVisit}
            className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-bg-card px-3.5 py-2 text-sm font-medium text-text-primary hover:bg-bg-hover transition-control"
          >
            <Activity className="h-4 w-4 text-accent" />
            Log test event
          </button>
          <button
            type="button"
            onClick={onOpenAddPanel}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-3.5 py-2 text-sm font-semibold text-bg hover:opacity-90 transition-control"
          >
            <Plus className="h-4 w-4" />
            Add panel
          </button>
        </div>
      </div>

      <section aria-label="Configured websites">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {panels.map((panel) => {
            const Icon = getSiteIcon(panel.type)
            const siteEventsCount = events.filter((e) => e.siteId === panel.id).length
            return (
              <button
                key={panel.id}
                type="button"
                onClick={() => onSelectPanel(panel.id)}
                className="group flex flex-col justify-between rounded-xl border border-border-subtle bg-bg-card p-5 text-left hover:border-accent/50 hover:bg-bg-hover transition-control"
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

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {panel.modules.slice(0, 3).map((mod) => (
                      <span
                        key={mod}
                        className="rounded-md border border-border-subtle bg-bg px-2 py-0.5 text-xs text-text-secondary"
                      >
                        {mod}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-3 text-xs">
                  <span className="font-mono text-text-muted">{panel.stack}</span>
                  <span className={panel.maintenance ? 'text-status-warn' : 'text-status-ok'}>
                    {panel.maintenance ? 'Maintenance' : `${siteEventsCount} recent events`}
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
              Visitors &amp; activity feed
            </h2>
            <p className="text-xs text-text-secondary">
              Users arriving across your websites and what happened in each session.
            </p>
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
              Subscribers &amp; visitor intelligence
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
                    No subscribers captured yet.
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
