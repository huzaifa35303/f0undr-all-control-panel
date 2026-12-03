import React, { useState } from 'react'
import { TrendingUp, Plus, Trash2, Globe, Search } from 'lucide-react'

export default function SeoRankingPanel({
  panels,
  keywords,
  onAddKeyword,
  onUpdateRank,
  onDeleteKeyword,
}) {
  const [site, setSite] = useState('f0undrteam.site')
  const [keyword, setKeyword] = useState('')
  const [targetUrl, setTargetUrl] = useState('/')
  const [rank, setRank] = useState('#1')
  const [intent, setIntent] = useState('Brand')

  function handleAdd(e) {
    e.preventDefault()
    if (!keyword.trim()) return
    onAddKeyword({
      id: `kw-${Date.now()}`,
      site,
      keyword: keyword.trim(),
      targetUrl: targetUrl.trim() || '/',
      rank: rank.trim() || '#1',
      intent,
    })
    setKeyword('')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
          Google &amp; Browser Ranking
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Track target keywords people search on Google and browsers, ranking positions, and website SEO overview.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {panels.map((p) => {
          const siteKeywords = keywords.filter((k) => k.site === p.name || k.site === p.subtitle)
          const topOneCount = siteKeywords.filter((k) => k.rank === '#1').length
          return (
            <div
              key={p.id}
              className="rounded-xl border border-border-subtle bg-bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 text-accent" />
                  <span className="font-semibold text-text-primary">{p.name}</span>
                </div>
                <span className="rounded bg-status-ok/15 px-2 py-0.5 text-xs font-medium text-status-ok">
                  {topOneCount} #1 rank
                </span>
              </div>
              <div className="mt-2 text-xs text-text-muted">{p.domain}</div>
              <div className="mt-3 text-xs text-text-secondary">
                {siteKeywords.length} tracked keywords · Sitemap &amp; Robots active
              </div>
            </div>
          )
        })}
      </div>

      <div className="rounded-xl border border-border-subtle bg-bg-card">
        <div className="border-b border-border-subtle px-5 py-4">
          <h2 className="text-base font-semibold text-text-primary">
            Search keywords &amp; ranking targets
          </h2>
          <p className="text-xs text-text-secondary">
            Manage keywords visitors search on Google, Bing, and browsers to reach #1.
          </p>
        </div>

        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 gap-3 border-b border-border-subtle p-5 md:grid-cols-5"
        >
          <select
            value={site}
            onChange={(e) => setSite(e.target.value)}
            className="rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
          >
            {panels.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              required
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search keyword (e.g. f0undr ai)"
              className="w-full rounded-lg border border-border-strong bg-bg py-2 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          </div>
          <input
            type="text"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="Target path (/)"
            className="rounded-lg border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-bg hover:opacity-90 transition-control"
          >
            <Plus className="h-4 w-4" />
            Add keyword
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs text-text-muted">
                <th className="px-5 py-3 font-medium">Website</th>
                <th className="px-5 py-3 font-medium">Search Keyword</th>
                <th className="px-5 py-3 font-medium">Target Path</th>
                <th className="px-5 py-3 font-medium">Intent</th>
                <th className="px-5 py-3 font-medium">Rank</th>
                <th className="px-5 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {keywords.map((item) => (
                <tr key={item.id} className="hover:bg-bg-hover/60 transition-control">
                  <td className="whitespace-nowrap px-5 py-3.5 font-medium text-text-primary">
                    {item.site}
                  </td>
                  <td className="px-5 py-3.5 text-text-primary">{item.keyword}</td>
                  <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-accent">
                    {item.targetUrl}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs text-text-secondary">
                    {item.intent}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <select
                      value={item.rank}
                      onChange={(e) => onUpdateRank(item.id, e.target.value)}
                      className="rounded-md border border-border-strong bg-bg px-2 py-1 font-mono text-xs text-status-ok focus:border-accent focus:outline-none"
                    >
                      <option value="#1">#1</option>
                      <option value="#2">#2</option>
                      <option value="#3">#3</option>
                      <option value="#4">#4</option>
                      <option value="#5">#5</option>
                      <option value="Top 10">Top 10</option>
                    </select>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteKeyword(item.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-status-err/30 bg-status-err/10 px-2.5 py-1 text-xs text-status-err hover:bg-status-err/20 transition-control"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
