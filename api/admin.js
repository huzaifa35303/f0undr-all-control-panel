import { getFeed } from '../server/feeds.js'
import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { DEFAULT_PANELS } from '../src/data/ecosystem.js'
import { storage } from '../server/storage.js'

const derive = promisify(scrypt)
const random = () => randomBytes(32).toString('hex')
const digest = value => createHash('sha256').update(value).digest('hex')
const emailOf = value => String(value || '').trim().toLowerCase()
const allowed = {
  Owner: ['controlUsers','panels','accounts','aiKeys','blocklist','orders','events','teamMembers','driveFiles','seoKeywords'],
  Admin: ['panels','accounts','aiKeys','blocklist','orders','events','teamMembers','driveFiles','seoKeywords'],
  Editor: ['teamMembers','seoKeywords']
}

function initial() {
  const records = Object.fromEntries(allowed.Owner.map(key => [key, []]))
  records.panels = DEFAULT_PANELS
  return { records, revision: 0, sessions: [], attempts: [] }
}

async function prepareUsers(rows, previous, ownerEmail, controls) {
  const seen = new Set(controls ? [ownerEmail] : [])
  const ids = new Set()
  const result = []
  for (const row of rows) {
    const email = emailOf(row.email)
    if (!/^\S+@\S+\.\S+$/.test(email) || seen.has(email) || ids.has(row.id)) return
    seen.add(email)
    ids.add(row.id)
    const old = previous.find(item => item.id === row.id)
    if (old) {
      result.push(controls ? { ...old, active: row.active === true } : { ...old, restrictions: row.restrictions })
      continue
    }
    if (typeof row.password !== 'string' || row.password.length < 12 || row.password.length > 256) return
    if (controls && !Object.hasOwn(allowed,row.role)) return
    const salt = random()
    const hash = (await derive(row.password,salt,64)).toString('hex')
    const { password, ...fields } = row
    result.push({ ...fields,email,salt,hash })
  }
  return result
}

export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type','application/json')
  function reply(status, data) {
    res.statusCode = status
    res.end(JSON.stringify(typeof data === 'string' ? { error: data } : data))
  }
  try {
    if (req.method !== 'POST' || req.headers['content-type']?.split(';')[0] !== 'application/json' || req.headers['x-admin'] !== '1') return reply(403,'Request denied')
    const secure = Boolean(process.env.VERCEL || req.socket.encrypted)
    if (req.headers.origin !== (secure ? 'https://' : 'http://') + req.headers.host) return reply(403,'Invalid origin')
    const ownerEmail = emailOf(process.env.ADMIN_EMAIL)
    const secret = process.env.ADMIN_PASSWORD
    if (!ownerEmail || !secret || secret.length < 16) return reply(503,'Configure ADMIN_EMAIL and ADMIN_PASSWORD on the server.')
    let body = req.body
    if (!body) {
      let raw = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        raw += chunk
        if (raw.length > 1000000) return reply(413,'Request too large')
      }
      body = JSON.parse(raw)
    }
    const store = await storage()
    const old = await store.read()
    const state = old ? JSON.parse(old) : initial()
    const { records } = state
    const save = () => store.save(old,JSON.stringify(state))
    const now = Date.now()
    const token = req.headers.cookie?.match(/(?:^|;\s*)foundr_session=([a-f0-9]{64})(?:;|$)/)?.[1] || ''
    const cookie = (value,age) => res.setHeader('Set-Cookie','foundr_session='+value+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age+(secure ? '; Secure' : ''))
    const conflict = () => reply(409,'Data changed elsewhere. Reload before retrying.')
    state.sessions = state.sessions.filter(s => s.until > now)
    let session = state.sessions.find(s => s.id === digest(token))
    if (body.action === 'logout') {
      state.sessions = state.sessions.filter(s => s !== session)
      if (!await save()) return conflict()
      cookie('',0)
      return reply(200,{})
    }
    const root = { email:ownerEmail, name:'Owner', role:'Owner', active:true, hash:digest(secret) }
    const find = email => email === ownerEmail ? root : records.controlUsers.find(u => u.active && u.email === email)
    if (body.action === 'login') {
      const email = emailOf(body.email)
      const user = find(email)
      const key = digest(email)
      state.attempts = state.attempts.filter(a => now-a.time < 300000)
      if (state.attempts.filter(a => a.key === key).length >= 8 || state.attempts.length >= 100) return reply(429,'Too many attempts. Retry in five minutes.')
      const pass = String(body.password || '').slice(0,257)
      const computed = await derive(pass,user?.salt || ownerEmail,64)
      const valid = user === root ? timingSafeEqual(Buffer.from(digest(pass)),Buffer.from(root.hash)) : user && timingSafeEqual(computed,Buffer.from(user.hash,'hex'))
      if (!valid) {
        state.attempts.push({ key,time:now })
        if (!await save()) return conflict()
        return reply(401,'Invalid email or password.')
      }
      const value = random()
      session = { id:digest(value),email,stamp:digest(user.hash),until:now+43200000 }
      state.sessions = [...state.sessions.filter(s => s.id !== digest(token)).slice(-199), session]
      if (!await save()) return conflict()
      cookie(value,43200)
    }
    const user = session && find(session.email)
    if (!user || session.stamp !== digest(user.hash)) return reply(401,'Sign in again.')
    const keys = allowed[user.role]
    if (body.action === 'feed') {
      const seo = body.source === 'search'
      if (!keys.includes(seo ? 'seoKeywords' : 'accounts')) return reply(403,'Permission denied')
      try {
        return reply(200, await getFeed(body))
      } catch {
        return reply(503, seo ? 'Search Console unavailable. Check Google credentials and property access.' : 'Directory unavailable. Check the service URL and read key.')
      }
    }
    if (body.action === 'remote') {
      const { path, payload } = body
      if (!keys.includes('blocklist') || !['blocklist','subscribers','blocklist/block','blocklist/unblock'].includes(path)) return reply(403,'Permission denied')
      const token = process.env.ADMIN_SITE_TOKEN
      if (!token) return reply(503,'Live access requires ADMIN_SITE_TOKEN and a connected website.')
      const write = path.includes('/')
      if (write && !(path === 'blocklist/block' ? payload?.value && Array.isArray(payload.sites) : payload?.id)) return reply(400,'Invalid rule')
      const response = await fetch('https://www.f0undrteam.site/api/' + path, {
        method: write ? 'POST' : 'GET',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type':'application/json' },
        body: write ? JSON.stringify({ ...payload, blockedBy:user.email }) : undefined,
        redirect:'error', signal:AbortSignal.timeout(8000)
      })
      const result = await response.json()
      if (!response.ok || !result.ok || !Array.isArray(result.items)) return reply(502,'Website request failed.')
      return reply(200,{ items:result.items })
    }
    if (body.action === 'save') {
      const changes = Object.entries(body.changes || {})
      if (changes.some(([key]) => !keys.includes(key))) return reply(403,'Permission denied')
      if (body.revision !== state.revision) return conflict()
      for (const [key,rows] of changes) {
        if (!Array.isArray(rows) || rows.some(r => !r || typeof r.id !== 'string')) return reply(400,'Invalid records')
        if (['accounts','controlUsers'].includes(key)) {
          const users = await prepareUsers(rows,records[key],ownerEmail,key === 'controlUsers')
          if (!users) return reply(400,'Check duplicate emails, roles and password length (12–256 characters).')
          records[key] = users
          state.sessions = state.sessions.filter(s => find(s.email))
        } else {
          if (key === 'panels' && rows.some(p => !/^https?:\/\//i.test(p.domain) || !/^https?:\/\//i.test(p.localUrl))) return reply(400,'Use HTTP or HTTPS panel URLs.')
          records[key] = rows
        }
      }
      state.revision++
      if (!await save()) return conflict()
    }
    const data = Object.fromEntries(allowed.Owner.map(key => [key,keys.includes(key) || key === 'panels' ? records[key].map(({hash,salt,password,...row}) => row) : []]))
    return reply(200,{ user:{email:user.email,name:user.name,role:user.role},data,revision:state.revision,keys })
  } catch {
    reply(503,'Admin service unavailable. Check database configuration.')
  }
}
