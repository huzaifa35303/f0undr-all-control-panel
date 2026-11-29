import React, { useState } from 'react'
import {
  Cpu,
  Database,
  Plug,
  Network,
  Palette,
  SearchCheck,
  Webhook,
  ShieldAlert,
  Mic,
  Check,
} from 'lucide-react'

const TOOL_ICONS = {
  agents: Cpu,
  'codebase-memory': Database,
  mcp: Plug,
  graphify: Network,
  hallmark: Palette,
  openseo: SearchCheck,
  'public-apis': Webhook,
  rea: ShieldAlert,
  'voice-studio': Mic,
}

export default function ToolsHubPanel({ tools, onToggleTool }) {
  const [lastAction, setLastAction] = useState('')

  function handleRunAction(toolName, actionLabel) {
    setLastAction(`${toolName}: "${actionLabel}" queued`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
            Platform &amp; tools hub
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Unified control for Agents, Codebase Memory, MCP, Graphify, Hallmark, OpenSEO, Public APIs, REA, and Voice Studio.
          </p>
        </div>
        {lastAction && (
          <div className="inline-flex items-center gap-2 rounded-lg border border-accent/30 bg-accent-subtle px-3 py-1.5 text-xs font-medium text-accent">
            <Check className="h-3.5 w-3.5" />
            {lastAction}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tools.map((tool) => {
          const Icon = TOOL_ICONS[tool.id] || Cpu
          return (
            <div
              key={tool.id}
              className="flex flex-col justify-between rounded-xl border border-border-subtle bg-bg-card p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-strong bg-bg text-accent">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-text-primary">{tool.name}</h2>
                      <div className="text-xs text-text-muted">{tool.category}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleTool(tool.id)}
                    className={`rounded-md border px-2 py-0.5 text-xs font-medium transition-control ${
                      tool.enabled
                        ? 'border-status-ok/30 bg-status-ok/15 text-status-ok'
                        : 'border-border-strong bg-bg text-text-muted'
                    }`}
                  >
                    {tool.enabled ? 'Active' : 'Disabled'}
                  </button>
                </div>

                <p className="mt-3 text-sm text-text-secondary">{tool.description}</p>
              </div>

              <div className="mt-5 space-y-3 border-t border-border-subtle pt-3.5">
                <div className="font-mono text-xs text-text-muted">{tool.endpoint}</div>
                <div className="flex flex-wrap gap-1.5">
                  {tool.controls.map((ctrl) => (
                    <button
                      key={ctrl}
                      type="button"
                      disabled={!tool.enabled}
                      onClick={() => handleRunAction(tool.name, ctrl)}
                      className="rounded-md border border-border-strong bg-bg px-2.5 py-1 text-xs font-medium text-text-primary hover:border-accent/50 hover:text-accent transition-control disabled:opacity-40"
                    >
                      {ctrl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
