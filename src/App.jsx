import React, { useState, useEffect, useRef } from 'react'
import { Menu, Plus, LogOut } from 'lucide-react'
import Sidebar from './components/Sidebar.jsx'
import OverviewPanel from './components/OverviewPanel.jsx'
import SiteAdminPanel from './components/SiteAdminPanel.jsx'
import SeoRankingPanel from './components/SeoRankingPanel.jsx'
import OwnerPanel from './components/OwnerPanel.jsx'
import LoginGate from './components/LoginGate.jsx'
import AddPanelModal from './components/AddPanelModal.jsx'
import BlockedLockout3D from './components/BlockedLockout3D.jsx'
import useWorkspace, { request } from './useWorkspace.js'

export default function App() {
  const { workspace, setter, execute, busy, error, setError } = useWorkspace()
  const [activeView, setActiveView] = useState('overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [lockoutPreview, setLockoutPreview] = useState(null)
  const [subscribers, setSubscribers] = useState([])
  const [liveRules, setLiveRules] = useState([])
  const [apiTarget, setApiTarget] = useState('local')
  const currentUser = workspace?.user
  const live = apiTarget === 'live'

  const requests = useRef(new Map())
  const canManageRules = workspace?.keys.includes('blocklist')

  async function remote(path, payload) {
    const key = path.split('/')[0]
    const active = requests.current
    const previous = active.get(key)
    if (previous?.writing) throw Error('Wait for the firewall update to finish.')
    previous?.controller.abort()
    const controller = new AbortController()
    active.set(key, { controller, writing: Boolean(payload) })
    try {
      const result = await request('remote', { path, payload }, controller.signal)
      controller.signal.throwIfAborted()
      if (!Array.isArray(result.items)) throw Error('Invalid website response.')
      return result.items
    } finally {
      if (active.get(key)?.controller === controller) active.delete(key)
    }
  }

  function loadRemoteData() {
    if (!live || !canManageRules) return
    setError('')
    const report = err => {
      if (err.name !== 'AbortError') setError(err.message)
    }
    remote('blocklist').then(setLiveRules).catch(report)
    remote('subscribers').then(setSubscribers).catch(report)
  }

  useEffect(() => {
    setLiveRules([])
    setSubscribers([])
    if (!currentUser) {
      setApiTarget('local')
      setActiveView('overview')
      setMobileOpen(false)
      setLockoutPreview(null)
      setIsAddModalOpen(false)
    }
    if (live && canManageRules) loadRemoteData()
    return () => {
      for (const { controller } of requests.current.values()) controller.abort()
      requests.current.clear()
    }
  }, [live, currentUser?.email, canManageRules])

  function handleLogout() {
    setActiveView('overview')
    setApiTarget('local')
    setLockoutPreview(null)
    setIsAddModalOpen(false)
    execute('logout')
  }

  if (workspace === undefined || busy && !workspace) return <p role="status">Loading…</p>
  if (!workspace) return <LoginGate error={error} onLogin={fields => execute('login', fields)} />

  const { controlUsers, panels, teamMembers, driveFiles, accounts, seoKeywords, aiKeys, orders, events } = workspace.data
  const blocklist = live ? liveRules : workspace.data.blocklist
  const setControlUsers = setter('controlUsers')
  const setPanels = setter('panels')
  const setTeamMembers = setter('teamMembers')
  const setDriveFiles = setter('driveFiles')
  const setAccounts = setter('accounts')
  const setSeoKeywords = setter('seoKeywords')
  const setAiKeys = setter('aiKeys')
  const setOrders = setter('orders')
  const setEvents = setter('events')
  const setBlocklist = setter('blocklist')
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
        timestamp: new Date().toISOString(),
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
    const prefix = 'Reference ' + crypto.randomUUID().slice(0, 12)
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

  async function handleBlockEntity({ value, type, sites, reason }) {
    if (!workspace.keys.includes('blocklist')) return setError('Permission denied')
    const entry = { value, type, sites, reason, blockedBy: currentUser.email }
    if (live) {
      try {
        setLiveRules(await remote('blocklist/block', entry))
      } catch (err) {
        return err.name === 'AbortError' ? undefined : setError(err.message)
      }
    } else {
      setBlocklist(prev => [{ ...entry, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...prev])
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
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ])
  }

  async function handleUnblockEntity(id) {
    if (!live) return setBlocklist(prev => prev.filter(item => item.id !== id))
    try {
      setLiveRules(await remote('blocklist/unblock', { id }))
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message)
    }
  }

  return (
    <div inert={busy ? '' : undefined} className="flex min-h-screen bg-bg text-text-primary">
      <Sidebar
        owner={currentUser.role === 'Owner'}
        panels={panels}
        activeView={activeView}
        onSelectView={setActiveView}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-bg/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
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
                ? 'Overview'
                : activeView === 'seo'
                ? 'Keywords'
                : activeView === 'owner'
                ? 'Team access'
                : activePanel
                ? `${activePanel.name} Admin`
                : 'Control Panel'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Firewall and subscriber source" title="Firewall and subscriber source" className="inline-flex rounded-lg border border-border-strong bg-bg-card p-0.5 text-xs">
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

            {workspace.keys.includes('panels') && <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-bg-card px-3 py-1.5 text-xs font-medium text-text-primary hover:border-accent/50 hover:text-accent transition-control"
            >
              <Plus className="h-3.5 w-3.5" />
              Add panel
            </button>}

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
          {error && <div role="alert" className="mb-4 text-status-err">{error}</div>}
          {busy && <p role="status">Saving…</p>}
          {activeView === 'overview' && (
            <OverviewPanel
              panels={panels}
              events={events}
              blocklist={blocklist}
              subscribers={live ? subscribers : []}
              onRefreshSubscribers={live && workspace.keys.includes('blocklist') ? loadRemoteData : undefined}
              onClearLogs={() => handleClearLogs(null)}
              onRemoveEvent={handleRemoveEvent}
              onSelectPanel={setActiveView}
              onBlockEntity={handleBlockEntity}
              onUnblockEntity={handleUnblockEntity}
              onPreviewLockout={setLockoutPreview}
            />
          )}

          {activeView === 'seo' && (
            <SeoRankingPanel live={live}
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

          {activeView === 'owner' && currentUser.role === 'Owner' && (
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
            <SiteAdminPanel live={live}
              key={activePanel.id}
              panel={activePanel}
              onSaveSettings={patch => setPanels(rows => rows.map(row => row.id === activePanel.id ? { ...row, ...patch } : row))}
              panels={panels}
              blocklist={blocklist}
              subscribers={live ? subscribers : []}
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
