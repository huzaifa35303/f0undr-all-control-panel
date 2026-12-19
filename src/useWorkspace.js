import { useEffect, useRef, useState } from 'react'

async function request(action, fields = {}) {
  const response = await fetch('/api/admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Admin': '1' },
    body: JSON.stringify({ action, ...fields })
  })
  const result = await response.json()
  if (!response.ok) throw Object.assign(new Error(result.error), { status: response.status })
  return result
}

export default function useWorkspace() {
  const [workspace, setWorkspace] = useState()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(null)

  useEffect(() => {
    let active = true
    request('read').then(result => {
      if (active) setWorkspace(result)
    }).catch(err => {
      if (active) {
        setWorkspace(null)
        if (err.status !== 401) setError(err.message)
      }
    })
    return () => { active = false }
  }, [])

  async function execute(action, fields) {
    setBusy(true)
    setError('')
    try {
      const result = await request(action, fields)
      setWorkspace(action === 'logout' ? null : result)
    } catch (err) {
      if (err.status === 401) setWorkspace(null)
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function setter(key) {
    return update => {
      if (!workspace.keys.includes(key)) return setError('Your role cannot edit these records.')
      if (!pending.current) {
        pending.current = {}
        queueMicrotask(() => {
          const changes = pending.current
          pending.current = null
          execute('save', { revision: workspace.revision, changes })
        })
      }
      const prev = pending.current[key] || workspace.data[key]
      pending.current[key] = typeof update === 'function' ? update(prev) : update
    }
  }

  return { workspace, setter, execute, busy, error, setError }
}
