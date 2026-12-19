import React, { useEffect, useState } from 'react'
import { request } from '../useWorkspace.js'

export default function LiveFeed({ source }) {
  const [page,setPage] = useState(1)
  const [site,setSite] = useState('')
  const [data,setData] = useState(null)
  const [refresh,setRefresh] = useState(0)
  const seo = source === 'search'
  useEffect(() => {
    const controller = new AbortController()
    let active = true
    let timer
    async function load() {
      try {
        const result = await request('feed',{source,page,site},controller.signal)
        if (active) setData({...result,time:new Date().toLocaleTimeString()})
      } catch (error) {
        if (active) setData({error:error.message})
      }
      if (active && !seo) timer = setTimeout(load,30000)
    }
    setData(null)
    load()
    return () => { active = false; controller.abort(); clearTimeout(timer) }
  },[source,page,site,refresh,seo])
  const headings = seo ? ['Query','Page','Clicks','Impressions','CTR','Avg. position'] : ['Name','Email','Status','Joined']
  return <section className="rounded-xl border border-border-strong p-5 space-y-4 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-semibold">{seo ? 'Google Search Console' : source === 'drive' ? 'Drive users' : 'f0undr Accounts'}</h2>
      <button className="text-accent" onClick={()=>setRefresh(v=>v+1)}>Refresh</button>
    </div>
    {!data ? <p>Loading…</p> : data.error ? <p role="alert">{data.error}</p> : <>
      {seo && <select className="bg-bg" value={data.property} onChange={e=>{setSite(e.target.value);setPage(1)}}>
        {data.properties.map(p=><option key={p}>{p}</option>)}
      </select>}
      <p className="text-xs text-text-secondary">{seo ? data.startDate+' – '+data.endDate+' · Reporting delay applies' : 'Updated '+data.time+' · Refreshes every 30 seconds'}</p>
      <div className="overflow-x-auto"><table className="w-full text-left">
        <thead><tr>{headings.map(h=><th className="pr-5 pb-3" key={h}>{h}</th>)}</tr></thead>
        <tbody>{data.rows.map(r=><tr className="border-t border-border-strong" key={r.id || JSON.stringify(r.keys)}>
          {(seo ? [...(r.keys || [null,null]),r.clicks,r.impressions,(r.ctr*100).toFixed(2)+'%',Number.isFinite(r.position) ? r.position.toFixed(1) : '-'] : [r.name,r.email,r.status,new Date(r.created).toLocaleDateString()]).map((v,i)=><td className="max-w-sm break-words py-3 pr-4" key={i}>{v ?? '—'}</td>)}
        </tr>)}</tbody>
      </table></div>
      {!data.rows.length && <p>No records on this page.</p>}
      <div className="flex gap-4"><button disabled={page===1} onClick={()=>setPage(page-1)}>Previous</button>{page}<button disabled={data.rows.length<50} onClick={()=>setPage(page+1)}>Next</button></div>
    </>}
  </section>
}
