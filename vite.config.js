import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

const BLOCKLIST_FILE = path.resolve(process.cwd(), 'blocklist.json')

const DEFAULT_BLOCKLIST = [
  {
    id: 'blk-1',
    type: 'ip',
    value: '45.134.112.77',
    sites: ['founder-ai', 'founderteam-main'],
    reason: 'Automated rate-limit abuse on /api/chat',
    blockedBy: 'API',
    createdAt: '2026-11-29 13:45',
  },
  {
    id: 'blk-2',
    type: 'email',
    value: 'spam.bot@mailinator.com',
    sites: ['founder-order'],
    reason: 'Repeated invalid order submissions',
    blockedBy: 'Admin',
    createdAt: '2026-11-29 12:10',
  },
]

function readBlocklist() {
  try {
    if (!fs.existsSync(BLOCKLIST_FILE)) {
      fs.writeFileSync(BLOCKLIST_FILE, JSON.stringify(DEFAULT_BLOCKLIST, null, 2))
      return DEFAULT_BLOCKLIST
    }
    return JSON.parse(fs.readFileSync(BLOCKLIST_FILE, 'utf-8'))
  } catch {
    return DEFAULT_BLOCKLIST
  }
}

function writeBlocklist(items) {
  fs.writeFileSync(BLOCKLIST_FILE, JSON.stringify(items, null, 2))
}

function blocklistApiPlugin() {
  return {
    name: 'f0undr-blocklist-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/blocklist')) return next()

        res.setHeader('Content-Type', 'application/json')
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          return res.end()
        }

        const url = new URL(req.url, 'http://localhost')

        if (req.method === 'GET' && url.pathname === '/api/blocklist') {
          return res.end(JSON.stringify({ ok: true, items: readBlocklist() }))
        }

        if (req.method === 'GET' && url.pathname === '/api/blocklist/check') {
          const rawSocketIp =
            req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
            req.socket.remoteAddress ||
            '127.0.0.1'
          const detectedIp = rawSocketIp.replace(/^::ffff:/, '') === '::1' ? '127.0.0.1' : rawSocketIp.replace(/^::ffff:/, '')
          const ip = url.searchParams.get('ip')?.trim() || detectedIp
          const email = url.searchParams.get('email')?.trim().toLowerCase() || ''
          const phone = (url.searchParams.get('phone')?.trim() || '').replace(/[^\d+]/g, '').replace(/^00/, '+')
          const site = url.searchParams.get('site')?.trim() || ''
          const items = readBlocklist()
          const match = items.find((item) => {
            const siteMatch = !site || item.sites.includes('all') || item.sites.includes(site)
            if (!siteMatch) return false
            if (item.type === 'ip' && (item.value === ip || item.value === detectedIp)) return true
            if (email && item.type === 'email' && item.value.toLowerCase() === email) return true
            if (phone && item.type === 'phone' && item.value.replace(/[^\d+]/g, '').replace(/^00/, '+') === phone) return true
            return false
          })
          return res.end(JSON.stringify({ blocked: Boolean(match), ip, rule: match || null }))
        }

        if (req.method === 'POST') {
          let body = ''
          req.on('data', (chunk) => {
            body += chunk
          })
          req.on('end', () => {
            try {
              const payload = JSON.parse(body || '{}')
              const items = readBlocklist()

              if (url.pathname === '/api/blocklist/block') {
                const rawVal = String(payload.value || '').trim()
                const digits = rawVal.replace(/\D/g, '')
                const type =
                  payload.type === 'email' || rawVal.includes('@')
                    ? 'email'
                    : payload.type === 'phone' || (!rawVal.includes('.') && digits.length >= 7)
                    ? 'phone'
                    : 'ip'
                const value = type === 'phone' ? rawVal.replace(/[^\d+]/g, '').replace(/^00/, '+') : rawVal
                const sites =
                  Array.isArray(payload.sites) && payload.sites.length > 0
                    ? payload.sites
                    : ['founderteam-main', 'founder-ai', 'founder-order']
                if (!value) {
                  res.statusCode = 400
                  return res.end(JSON.stringify({ ok: false, error: 'Missing IP or email value' }))
                }
                const entry = {
                  id: `blk-${Date.now()}`,
                  type,
                  value,
                  sites,
                  reason: String(payload.reason || 'Blocked by administrator').trim(),
                  blockedBy: payload.blockedBy || 'API',
                  createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                }
                const nextItems = [entry, ...items.filter((i) => !(i.type === type && i.value === value))]
                writeBlocklist(nextItems)
                return res.end(JSON.stringify({ ok: true, item: entry, items: nextItems }))
              }

              if (url.pathname === '/api/blocklist/unblock') {
                const id = payload.id
                const value = payload.value
                const nextItems = items.filter((i) => (id ? i.id !== id : i.value !== value))
                writeBlocklist(nextItems)
                return res.end(JSON.stringify({ ok: true, items: nextItems }))
              }

              res.statusCode = 404
              return res.end(JSON.stringify({ ok: false, error: 'Unknown blocklist endpoint' }))
            } catch {
              res.statusCode = 400
              return res.end(JSON.stringify({ ok: false, error: 'Invalid JSON payload' }))
            }
          })
          return
        }

        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), blocklistApiPlugin()],
  server: {
    port: 5175,
    host: true,
  },
})
