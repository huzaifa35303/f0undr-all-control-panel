import { homedir } from 'node:os'
import { join } from 'node:path'

let db

export async function storage() {
  const { ADMIN_REDIS_URL: url, ADMIN_REDIS_TOKEN: token } = process.env
  if (url || token || process.env.VERCEL) {
    if (!url?.startsWith('https://') || !token) throw Error()
    async function run(...command) {
      const res = await fetch(url, {
        method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify(command), signal: AbortSignal.timeout(5000)
      })
      const data = await res.json()
      if (!res.ok || data.error) throw Error()
      return data.result
    }
    const key = 'foundr:admin:v1'
    return {
      read: () => run('GET', key),
      save: (old, next) => run('EVAL', "if (redis.call('GET',KEYS[1]) or '') ~= ARGV[1] then return 0 end redis.call('SET',KEYS[1],ARGV[2]) return 1", 1, key, old || '', next)
    }
  }
  if (!db) {
    const { DatabaseSync } = await import('node:sqlite')
    db = new DatabaseSync(process.env.ADMIN_DB || join(homedir(), '.foundr-admin.sqlite'))
    db.exec('CREATE TABLE IF NOT EXISTS workspace(id INTEGER PRIMARY KEY, data TEXT)')
  }
  return {
    read: () => db.prepare('SELECT data FROM workspace WHERE id=1').get()?.data,
    save: (old, next) => db.prepare('INSERT INTO workspace VALUES(1,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data WHERE data=?').run(next,old || '').changes
  }
}
