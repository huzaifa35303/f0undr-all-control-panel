import React from 'react'
import {
  LayoutDashboard,
  TrendingUp,
  Crown,
  X,
} from 'lucide-react'

import { getPanelIcon } from './panelIcons.js'

export default function Sidebar({
  owner,
  panels,
  activeView,
  onSelectView,
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-border-subtle bg-bg-subtle transition-control lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent/40 bg-accent-subtle font-mono text-sm font-bold text-accent">
              f0
            </div>
            <div>
              <div className="text-sm font-semibold text-text-primary">f0undr Control</div>
              <div className="text-xs text-text-muted">controlpanel.f0undrteam.site</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1.5 text-text-secondary hover:bg-bg-hover hover:text-text-primary lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Admin panels">
          <div className="space-y-1">
            <div className="px-3 pb-1.5 text-xs font-medium text-text-muted">Command</div>
            <button
              type="button"
              onClick={() => {
                onSelectView('overview')
                onCloseMobile()
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-control ${
                activeView === 'overview'
                  ? 'border border-accent/30 bg-accent-subtle text-accent'
                  : 'border border-transparent text-text-secondary hover:bg-bg-hover hover:text-text-primary'
              }`}
            >
              <LayoutDashboard className="h-4 w-4 shrink-0" />
              <span>Overview</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectView('seo')
                onCloseMobile()
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-control ${
                activeView === 'seo'
                  ? 'border border-accent/30 bg-accent-subtle text-accent'
                  : 'border border-transparent text-text-secondary hover:bg-bg-hover hover:text-text-primary'
              }`}
            >
              <TrendingUp className="h-4 w-4 shrink-0" />
              <span>Keywords</span>
            </button>

            {owner && (
            <button
              type="button"
              onClick={() => {
                onSelectView('owner')
                onCloseMobile()
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-control ${
                activeView === 'owner'
                  ? 'border border-accent/30 bg-accent-subtle text-accent'
                  : 'border border-transparent text-text-secondary hover:bg-bg-hover hover:text-text-primary'
              }`}
            >
              <Crown className="h-4 w-4 shrink-0" />
              <span>Team access</span>
            </button>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between px-3 pb-1.5">
              <span className="text-xs font-medium text-text-muted">Website panels</span>
            </div>

            {panels.map((panel) => {
              const Icon = getPanelIcon(panel.type)
              const isSelected = activeView === panel.id
              return (
                <button
                  key={panel.id}
                  type="button"
                  onClick={() => {
                    onSelectView(panel.id)
                    onCloseMobile()
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left transition-control ${
                    isSelected
                      ? 'border border-accent/30 bg-accent-subtle text-accent'
                      : 'border border-transparent text-text-secondary hover:bg-bg-hover hover:text-text-primary'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{panel.name}</div>
                      <div className="truncate text-xs text-text-muted">{panel.subtitle}</div>
                    </div>
                  </div>
                  {panel.maintenance && (
                    <span className="shrink-0 rounded bg-status-warn/15 px-1.5 py-0.5 text-[11px] font-medium text-status-warn">
                      Paused
                    </span>
                  )}
                </button>
              )
            })}

          </div>
        </nav>

        <div className="border-t border-border-subtle px-4 py-3 text-xs text-text-muted">
          <div className="flex items-center justify-between">
            <span>Panels configured</span>
            <span className="font-mono text-text-primary">{panels.length}</span>
          </div>
        </div>
      </aside>
    </>
  )
}
