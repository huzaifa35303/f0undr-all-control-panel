import React, { useState } from 'react'
import { ShieldAlert, X, Lock, Globe } from 'lucide-react'

export default function BlockedLockout3D({
  isOpen,
  onClose,
  ipAddress = '182.185.14.92',
  email = '',
  phone = '',
  siteName = 'founderteam.site',
  reason = 'Access denied by f0undr Security Firewall',
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  if (!isOpen) return null

  function handleMouseMove(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: -ny * 14, y: nx * 18 })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#05060a] p-6 text-text-primary"
      onMouseMove={handleMouseMove}
      role="dialog"
      aria-modal="true"
      aria-label="3D Blocked Screen Preview"
    >
      {/* 3D Animated Perspective Grid Floor */}
      <div className="lockout-grid-bg pointer-events-none" aria-hidden="true" />

      {/* Top Admin Preview Bar */}
      <div className="relative z-20 mb-8 flex w-full max-w-3xl items-center justify-between rounded-full border border-status-err/30 bg-[#0d1018]/90 px-4 py-2 text-xs">
        <div className="flex items-center gap-2 text-status-err">
          <Lock className="h-3.5 w-3.5" />
          <span>3D Lockout Preview — {siteName}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 rounded-full border border-border-strong bg-bg px-3 py-1 text-text-primary hover:border-accent hover:text-accent transition-control"
        >
          <X className="h-3.5 w-3.5" />
          Exit preview
        </button>
      </div>

      {/* 3D Scene Stage */}
      <div
        className="relative z-10 flex w-full max-w-xl flex-col items-center text-center"
        style={{ perspective: '1100px' }}
      >
        <div
          className="w-full rounded-2xl border border-status-err/40 bg-[#0c0e16]/90 p-8 shadow-[0_30px_90px_rgba(239,68,68,0.22)] backdrop-blur-xl transition-transform duration-150 ease-out"
          style={{
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Floating 3D Rotating Shield Cube */}
          <div
            className="mx-auto mb-6 flex h-24 w-24 items-center justify-center"
            style={{ transform: 'translateZ(48px)', transformStyle: 'preserve-3d' }}
          >
            <div className="lockout-cube">
              <div className="lockout-face lockout-front">
                <ShieldAlert className="h-9 w-9 text-status-err" />
              </div>
              <div className="lockout-face lockout-back">
                <Lock className="h-9 w-9 text-status-err" />
              </div>
              <div className="lockout-face lockout-left" />
              <div className="lockout-face lockout-right" />
              <div className="lockout-face lockout-top" />
              <div className="lockout-face lockout-bottom" />
            </div>
          </div>

          <h1
            className="text-4xl font-bold tracking-tight text-white sm:text-5xl"
            style={{ transform: 'translateZ(36px)' }}
          >
            You are blocked
          </h1>

          <p
            className="mx-auto mt-3 max-w-md text-sm text-text-secondary"
            style={{ transform: 'translateZ(24px)' }}
          >
            {reason}
          </p>

          {/* Down IP Address & Blocked Identity Readout */}
          <div
            className="mt-8 space-y-2.5 rounded-xl border border-status-err/30 bg-[#07080d] p-4 text-left"
            style={{ transform: 'translateZ(30px)' }}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="text-text-muted">Blocked IP address</span>
              <span className="font-mono text-sm font-semibold text-status-err">
                {ipAddress || 'Unknown IP'}
              </span>
            </div>

            {email && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-text-muted">Blocked email</span>
                <span className="font-mono text-sm font-semibold text-status-err">{email}</span>
              </div>
            )}

            {phone && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-text-muted">Blocked phone</span>
                <span className="font-mono text-sm font-semibold text-status-err">{phone}</span>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-border-subtle pt-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 text-text-muted">
                <Globe className="h-3.5 w-3.5" />
                Protected host
              </span>
              <span className="font-mono text-text-primary">{siteName}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
