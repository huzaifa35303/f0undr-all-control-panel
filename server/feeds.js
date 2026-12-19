async function json(url, options) {
  const res = await fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(10000) })
  if (!res.ok) throw Error()
  return res.json()
}

export async function getFeed({ source, page = 1, site }) {
  if (!Number.isSafeInteger(page) || page < 1 || page > 100000) throw Error()
  if (source === 'search') {
    const { ADMIN_GOOGLE_CLIENT_ID: client_id, ADMIN_GOOGLE_CLIENT_SECRET: client_secret, ADMIN_GOOGLE_REFRESH_TOKEN: refresh_token } = process.env
    if (!client_id || !client_secret || !refresh_token) throw Error()
    const { access_token } = await json('https://oauth2.googleapis.com/token', {
      method: 'POST', body: new URLSearchParams({ client_id, client_secret, refresh_token, grant_type: 'refresh_token' })
    })
    if (!access_token) throw Error()
    const headers = { Authorization: 'Bearer ' + access_token, 'Content-Type': 'application/json' }
    const base = 'https://www.googleapis.com/webmasters/v3/sites'
    const properties = (await json(base, { headers })).siteEntry?.filter(p => p.permissionLevel !== 'siteUnverifiedUser').map(p => p.siteUrl) || []
    if (!properties.length) throw Error()
    const property = properties.includes(site) ? site : properties[0]
    const date = days => new Date(Date.now() - days * 86400000).toISOString().slice(0,10)
    const startDate = date(28), endDate = date(1)
    const data = await json(base + '/' + encodeURIComponent(property) + '/searchAnalytics/query', {
      method: 'POST', headers, body: JSON.stringify({ startDate, endDate, dimensions: ['query','page'], rowLimit: 50, startRow: (page-1)*50 })
    })
    return { properties, property, startDate, endDate, rows: data.rows || [] }
  }
  if (!['accounts','drive'].includes(source)) throw Error()
  const prefix = 'ADMIN_' + source.toUpperCase()
  const key = process.env[prefix + '_KEY']
  const url = new URL('/api/control/directory?page=' + page, process.env[prefix + '_URL'])
  if (!key || (url.protocol !== 'https:' && !['localhost','127.0.0.1'].includes(url.hostname))) throw Error()
  const data = await json(url, { headers: { Authorization: 'Bearer ' + key } })
  return { rows: data.rows.map(({id,name,email,status,created}) => ({id,name,email,status,created})) }
}
