import { useEffect, useRef, useState } from 'react'

export async function request(action, fields = {}, signal) {
  const response = await fetch('/api/admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Admin': '1' },
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(45000)]) : AbortSignal.timeout(45000),
    body: JSON.stringify({ action, ...fields })
  })
  if (response.status === 401 && ['feed','remote'].includes(action) && !signal?.aborted) {
    window.dispatchEvent(new Event('admin-expired'))
  }
  const result = await response.json().catch(() => null)
  if (!response.ok || !result || typeof result !== 'object') {
    throw Object.assign(new Error(result?.error || 'Invalid server response. Reload and retry.'), { status: response.status })
  }
  return result
}

export default function useWorkspace() {
  const [workspace, setWorkspace] = useState()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(null)
  const queue = useRef(Promise.resolve())
  const latest = useRef(null)
  const generation = useRef(0)

  function publish(value) {
    latest.current = value
    setWorkspace(value)
  }

  function expire() {
    generation.current++
    publish(null)
  }

  useEffect(() => {
    const controller = new AbortController()
    const expired = () => {
      expire()
      setError('Session expired. Sign in again.')
    }
    window.addEventListener('admin-expired', expired)
    request('read', {}, controller.signal).then(result => {
      if (!controller.signal.aborted) publish(result)
    }).catch(err => {
      if (controller.signal.aborted) return
      publish(null)
      if (err.status !== 401) setError(err.message)
    })
    return () => {
      controller.abort()
      window.removeEventListener('admin-expired', expired)
    }
  }, [])

  function execute(action, fields) {
    const id = generation.current
    setBusy(true)
    setError('')
    const task = queue.current.then(async () => {
      if (id !== generation.current) return
      if (action === 'save') {
        const current = latest.current
        if (!current) return
        const changes = {}
        for (const [key, updates] of Object.entries(fields)) {
          changes[key] = updates.reduce((rows, update) =>
            typeof update === 'function' ? update(rows) : update, current.data[key])
        }
        fields = { changes, revision: current.revision }
      }
      const result = await request(action, fields)
      if (id !== generation.current) return
      if (action === 'logout') expire()
      else publish(result)
    }).catch(err => {
      if (id !== generation.current) return
      if (err.status === 401) expire()
      setError(err.message)
    }).finally(() => {
      if (queue.current === task) setBusy(false)
    })
    queue.current = task
    return task
  }

  function setter(key) {
    return update => {
      if (!workspace.keys.includes(key)) return setError('Your role cannot edit these records.')
      if (!pending.current) {
        pending.current = {}
        queueMicrotask(() => {
          const changes = pending.current
          pending.current = null
          execute('save', changes)
        })
      }
      pending.current[key] ??= []
      pending.current[key].push(update)
    }
  }

  return { workspace, setter, execute, busy, error, setError }
}
