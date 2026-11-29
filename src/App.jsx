import React, { useState, useEffect } from 'react'
import { Menu, Plus } from 'lucide-react'
import Sidebar from './components/Sidebar.jsx'
import OverviewPanel from './components/OverviewPanel.jsx'
import SiteAdminPanel from './components/SiteAdminPanel.jsx'
import ToolsHubPanel from './components/ToolsHubPanel.jsx'
import AddPanelModal from './components/AddPanelModal.jsx'
import BlockedLockout3D from './components/BlockedLockout3D.jsx'
import {
  DEFAULT_PANELS,
  INITIAL_MAIN_PAGES,
  INITIAL_AI_KEYS,
  INITIAL_ORDERS,
  INITIAL_VISITOR_EVENTS,
  ECOSYSTEM_TOOLS,
} from './data/ecosystem.js'

const STORAGE_KEY = 'f0undr_admin_panels_v1'

export default function App() {
  const [panels, setPanels] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : DEFAULT_PANELS
    } catch {
      return DEFAULT_PANELS
    }
  })

  const [activeView, setActiveView] = useState('overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  const [mainPages, setMainPages] = useState(INITIAL_MAIN_PAGES)
  const [aiKeys, setAiKeys] = useState(INITIAL_AI_KEYS)
  const [orders, setOrders] = useState(INITIAL_ORDERS)
  const [events, setEvents] = useState(INITIAL_VISITOR_EVENTS)
  const [tools, setTools] = useState(ECOSYSTEM_TOOLS)
  const [blocklist, setBlocklist] = useState([])
  const [subscribers, setSubscribers] = useState([])
  const [lockoutPreview, setLockoutPreview] = useState(null)
  const [apiTarget, setApiTarget] = useState('live')

  const apiBase = apiTarget === 'live' ? 'https://www.f0undrteam.site' : ''

  function loadRemoteData() {
    fetch(`${apiBase}/api/blocklist`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.ok && Array.isArray(data.items)) {
          setBlocklist(data.items)
        }
      })
      .catch(() => {})

    fetch(`${apiBase}/api/subscribers`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.ok && Array.isArray(data.items)) {
          setSubscribers(data.items)
        }
      })
      .catch(() => {})
  }

  useEffect(() => {
    loadRemoteData()
  }, [apiBase])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(panels))
    } catch {
      // Ignore storage quota errors
    }
  }, [panels])

  const activePanel = panels.find((p) => p.id === activeView) || null

  function handleAddPanel(newPanel) {
    setPanels((prev) => [...prev, newPanel])
    setActiveView(newPanel.id)
    setEvents((prev) => [
      {
        id: `evt-${Date.now()}`,
        siteId: newPanel.id,
        siteName: newPanel.name,
        visitor: 'admin',
        location: 'Control Panel',
        action: `Registered new website panel (${newPanel.subtitle})`,
        path: '/admin/panels',
        category: 'Visit',
        timestamp: 'Just now',
      },
      ...prev,
    ])
  }

  function handleToggleMaintenance(panelId) {
    setPanels((prev) =>
      prev.map((p) => (p.id === panelId ? { ...p, maintenance: !p.maintenance } : p))
    )
  }

  function handleDeletePanel(panelId) {
    setPanels((prev) => prev.filter((p) => p.id !== panelId))
    setActiveView('overview')
  }

  function handleTogglePagePublished(route) {
    setMainPages((prev) =>
      prev.map((pg) => (pg.route === route ? { ...pg, published: !pg.published } : pg))
    )
  }

  function handleCreateAiKey(label) {
    const suffix = Math.random().toString(16).slice(2, 6)
    const prefix = `f0_live_${Math.random().toString(16).slice(2, 6)}...${suffix}`
    setAiKeys((prev) => [
      {
        id: `key-${Date.now()}`,
        label,
        prefix,
        scope: 'chat, models',
        active: true,
        created: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ])
  }

  function handleRevokeAiKey(keyId) {
    setAiKeys((prev) => prev.map((k) => (k.id === keyId ? { ...k, active: false } : k)))
  }

  function handleUpdateOrderStatus(orderId, status) {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)))
  }

  function handleRecordEvent(evt) {
    setEvents((prev) => [evt, ...prev])
  }

  function handleToggleTool(toolId) {
    setTools((prev) =>
      prev.map((t) => (t.id === toolId ? { ...t, enabled: !t.enabled } : t))
    )
  }

  async function handleBlockEntity({ value, type, sites, reason, blockedBy }) {
    try {
      const res = await fetch(`${apiBase}/api/blocklist/block`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value, type, sites, reason, blockedBy }),
      })
      const data = await res.json()
      if (data?.ok && Array.isArray(data.items)) {
        setBlocklist(data.items)
      }
    } catch {
      const entry = {
        id: `blk-${Date.now()}`,
        type: type || (value.includes('@') ? 'email' : 'ip'),
        value,
        sites: sites || ['all'],
        reason: reason || 'Blocked by administrator',
        blockedBy: blockedBy || 'Admin',
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      }
      setBlocklist((prev) => [entry, ...prev])
    }

    setEvents((prev) => [
      {
        id: `evt-${Date.now()}`,
        siteId: sites?.includes('all') ? panels[0]?.id || 'founderteam-main' : sites?.[0] || 'founderteam-main',
        siteName: sites?.includes('all') ? 'All Websites' : panels.find((p) => p.id === sites?.[0])?.name || 'System',
        visitor: value,
        location: 'Firewall',
        action: `Blocked ${value} (${reason || 'Manual block'})`,
        path: '/api/blocklist/block',
        category: 'Alert',
        timestamp: 'Just now',
      },
      ...prev,
    ])
  }

  async function handleUnblockEntity(id) {
    try {
      const res = await fetch(`${apiBase}/api/blocklist/unblock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      const data = await res.json()
      if (data?.ok && Array.isArray(data.items)) {
        setBlocklist(data.items)
        return
      }
    } catch {
      // Fallback
    }
    setBlocklist((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <div className="flex min-h-screen bg-bg text-text-primary">
      <Sidebar
        panels={panels}
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenAddPanel={() => setIsAddModalOpen(true)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border-subtle bg-bg/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-border-subtle p-2 text-text-secondary hover:bg-bg-hover hover:text-text-primary lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="text-sm font-medium text-text-secondary">
              {activeView === 'overview'
                ? 'Overview & Live Users'
                : activeView === 'tools'
                ? 'Platform & Tools Hub'
                : activePanel
                ? `${activePanel.name} Admin`
                : 'Control Panel'}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex rounded-lg border border-border-strong bg-bg-card p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setApiTarget('live')}
                className={`rounded-md px-2.5 py-1 font-medium transition-control ${
                  apiTarget === 'live'
                    ? 'bg-accent text-bg'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Live
              </button>
              <button
                type="button"
                onClick={() => setApiTarget('local')}
                className={`rounded-md px-2.5 py-1 font-medium transition-control ${
                  apiTarget === 'local'
                    ? 'bg-accent text-bg'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Local
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-bg-card px-3 py-1.5 text-xs font-medium text-text-primary hover:border-accent/50 hover:text-accent transition-control"
            >
              <Plus className="h-3.5 w-3.5" />
              Add panel
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeView === 'overview' && (
            <OverviewPanel
              panels={panels}
              events={events}
              blocklist={blocklist}
              subscribers={subscribers}
              onRefreshSubscribers={loadRemoteData}
              onSelectPanel={setActiveView}
              onOpenAddPanel={() => setIsAddModalOpen(true)}
              onRecordEvent={handleRecordEvent}
              onBlockEntity={handleBlockEntity}
              onUnblockEntity={handleUnblockEntity}
              onPreviewLockout={setLockoutPreview}
            />
          )}

          {activeView === 'tools' && (
            <ToolsHubPanel tools={tools} onToggleTool={handleToggleTool} />
          )}

          {activePanel && (
            <SiteAdminPanel
              panel={activePanel}
              panels={panels}
              blocklist={blocklist}
              onToggleMaintenance={handleToggleMaintenance}
              onDeletePanel={handleDeletePanel}
              mainPages={mainPages}
              onTogglePagePublished={handleTogglePagePublished}
              aiKeys={aiKeys}
              onCreateAiKey={handleCreateAiKey}
              onRevokeAiKey={handleRevokeAiKey}
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              events={events}
              onBlockEntity={handleBlockEntity}
              onUnblockEntity={handleUnblockEntity}
              onPreviewLockout={setLockoutPreview}
            />
          )}
        </main>
      </div>

      <AddPanelModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddPanel={handleAddPanel}
      />

      <BlockedLockout3D
        isOpen={Boolean(lockoutPreview)}
        onClose={() => setLockoutPreview(null)}
        ipAddress={lockoutPreview?.ipAddress}
        email={lockoutPreview?.email}
        siteName={lockoutPreview?.siteName}
        reason={lockoutPreview?.reason}
      />
    </div>
  )
}
