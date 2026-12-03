import React, { useState, useEffect } from 'react'
import { Menu, Plus, LogOut } from 'lucide-react'
import Sidebar from './components/Sidebar.jsx'
import OverviewPanel from './components/OverviewPanel.jsx'
import SiteAdminPanel from './components/SiteAdminPanel.jsx'
import SeoRankingPanel from './components/SeoRankingPanel.jsx'
import OwnerPanel from './components/OwnerPanel.jsx'
import LoginGate from './components/LoginGate.jsx'
import AddPanelModal from './components/AddPanelModal.jsx'
import BlockedLockout3D from './components/BlockedLockout3D.jsx'
import {
  DEFAULT_PANELS,
  INITIAL_TEAM_MEMBERS,
  INITIAL_DRIVE_FILES,
  INITIAL_ACCOUNTS,
  INITIAL_SEO_KEYWORDS,
  INITIAL_AI_KEYS,
  INITIAL_ORDERS,
  INITIAL_VISITOR_EVENTS,
} from './data/ecosystem.js'

const STORAGE_KEY = 'f0undr_admin_panels_v2'
const AUTH_STORAGE_KEY = 'f0undr_admin_auth_v1'
const CONTROL_USERS_KEY = 'f0undr_control_users_v1'
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000 // 30 days (1 month)

function loadValidSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.expiresAt || Date.now() > parsed.expiresAt) {
      localStorage.removeItem(AUTH_STORAGE_KEY)
      return null
    }
    return parsed.user || null
  } catch {
    return null
  }
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(loadValidSession)
  const [controlUsers, setControlUsers] = useState(() => {
    try {
      const saved = localStorage.getItem(CONTROL_USERS_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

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

  const [teamMembers, setTeamMembers] = useState(INITIAL_TEAM_MEMBERS)
  const [driveFiles, setDriveFiles] = useState(INITIAL_DRIVE_FILES)
  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS)
  const [seoKeywords, setSeoKeywords] = useState(INITIAL_SEO_KEYWORDS)

  const [aiKeys, setAiKeys] = useState(INITIAL_AI_KEYS)
  const [orders, setOrders] = useState(INITIAL_ORDERS)
  const [events, setEvents] = useState(INITIAL_VISITOR_EVENTS)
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
    if (currentUser) {
      loadRemoteData()
    }
  }, [apiBase, currentUser])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(panels))
    } catch {}
  }, [panels])

  useEffect(() => {
    try {
      localStorage.setItem(CONTROL_USERS_KEY, JSON.stringify(controlUsers))
    } catch {}
  }, [controlUsers])

  function handleLogin(user) {
    setCurrentUser(user)
    try {
      localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({ user, expiresAt: Date.now() + SESSION_TTL_MS })
      )
    } catch {}
  }

  function handleLogout() {
    setCurrentUser(null)
    localStorage.removeItem(AUTH_STORAGE_KEY)
  }

  if (!currentUser) {
    return <LoginGate controlUsers={controlUsers} onLogin={handleLogin} />
  }

  const activePanel = panels.find((p) => p.id === activeView) || null

  function handleAddPanel(newPanel) {
    setPanels((prev) => [...prev, newPanel])
    setActiveView(newPanel.id)
    setEvents((prev) => [
      {
        id: `evt-${Date.now()}`,
        siteId: newPanel.id,
        siteName: newPanel.name,
        visitor: currentUser.email,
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

  function handleClearLogs(siteId = null) {
    if (siteId) {
      setEvents((prev) => prev.filter((e) => e.siteId !== siteId))
    } else {
      setEvents([])
    }
  }

  function handleRemoveEvent(eventId) {
    setEvents((prev) => prev.filter((e) => e.id !== eventId))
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
    } catch {}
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
                : activeView === 'seo'
                ? 'Ranking & Keywords'
                : activeView === 'owner'
                ? 'Owner Panel'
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

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-bg-card px-3 py-1.5 text-xs font-medium text-text-secondary hover:border-status-err/40 hover:text-status-err transition-control"
              title={`Signed in as ${currentUser.email}`}
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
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
              onClearLogs={() => handleClearLogs(null)}
              onRemoveEvent={handleRemoveEvent}
              onSelectPanel={setActiveView}
              onOpenAddPanel={() => setIsAddModalOpen(true)}
              onRecordEvent={handleRecordEvent}
              onBlockEntity={handleBlockEntity}
              onUnblockEntity={handleUnblockEntity}
              onPreviewLockout={setLockoutPreview}
            />
          )}

          {activeView === 'seo' && (
            <SeoRankingPanel
              panels={panels}
              keywords={seoKeywords}
              onAddKeyword={(kw) => setSeoKeywords((prev) => [kw, ...prev])}
              onUpdateRank={(id, rank) =>
                setSeoKeywords((prev) => prev.map((k) => (k.id === id ? { ...k, rank } : k)))
              }
              onDeleteKeyword={(id) =>
                setSeoKeywords((prev) => prev.filter((k) => k.id !== id))
              }
            />
          )}

          {activeView === 'owner' && (
            <OwnerPanel
              currentUser={currentUser}
              controlUsers={controlUsers}
              onAddUser={(u) => setControlUsers((prev) => [u, ...prev])}
              onToggleUserActive={(id) =>
                setControlUsers((prev) =>
                  prev.map((u) => (u.id === id ? { ...u, active: !u.active } : u))
                )
              }
              onDeleteUser={(id) =>
                setControlUsers((prev) => prev.filter((u) => u.id !== id))
              }
            />
          )}

          {activePanel && (
            <SiteAdminPanel
              panel={activePanel}
              panels={panels}
              blocklist={blocklist}
              subscribers={subscribers}
              teamMembers={teamMembers}
              onAddMember={(m) => setTeamMembers((prev) => [...prev, m])}
              onUpdateMember={(id, patch) =>
                setTeamMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)))
              }
              onDeleteMember={(id) =>
                setTeamMembers((prev) => prev.filter((m) => m.id !== id))
              }
              driveFiles={driveFiles}
              onAddDriveFile={(f) => setDriveFiles((prev) => [f, ...prev])}
              onUpdateDriveAccess={(id, access) =>
                setDriveFiles((prev) => prev.map((f) => (f.id === id ? { ...f, access } : f)))
              }
              onDeleteDriveFile={(id) =>
                setDriveFiles((prev) => prev.filter((f) => f.id !== id))
              }
              accounts={accounts}
              onAddAccount={(a) => setAccounts((prev) => [a, ...prev])}
              onToggleAccountRestriction={(id, opt) =>
                setAccounts((prev) =>
                  prev.map((a) => {
                    if (a.id !== id) return a
                    const has = a.restrictions.includes(opt)
                    const next = has
                      ? a.restrictions.filter((r) => r !== opt)
                      : [...a.restrictions, opt]
                    return { ...a, restrictions: next.length ? next : ['Full Access'] }
                  })
                )
              }
              onDeleteAccount={(id) =>
                setAccounts((prev) => prev.filter((a) => a.id !== id))
              }
              onToggleMaintenance={handleToggleMaintenance}
              onDeletePanel={handleDeletePanel}
              aiKeys={aiKeys}
              onCreateAiKey={handleCreateAiKey}
              onRevokeAiKey={handleRevokeAiKey}
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              events={events}
              onClearLogs={() => handleClearLogs(activePanel.id)}
              onRemoveEvent={handleRemoveEvent}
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
        phone={lockoutPreview?.phone}
        siteName={lockoutPreview?.siteName}
        reason={lockoutPreview?.reason}
      />
    </div>
  )
}
