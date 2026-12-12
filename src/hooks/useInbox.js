// Threads, unread count and upcoming viewings. One store, so the bell, the menu and the pages ask only once.
import { useEffect, useSyncExternalStore } from 'react'
import { apiRequest } from '../lib/api.js'

const EMPTY = { threads: [], viewings: [], unread: 0, loaded: false }
let state = EMPTY
let timer = null
const listeners = new Set()

const publish = (next) => { state = next; listeners.forEach((listener) => listener()) }

export async function refreshInbox() {
  try {
    const data = await apiRequest('/api/messages')
    publish({ threads: data.threads || [], viewings: data.viewings || [], unread: data.unread || 0, loaded: true })
  } catch {
    publish({ ...EMPTY, loaded: true })
  }
}

function subscribe(listener) {
  listeners.add(listener)
  if (!timer) timer = setInterval(() => { if (!document.hidden) refreshInbox() }, 30000)
  return () => {
    listeners.delete(listener)
    if (!listeners.size) { clearInterval(timer); timer = null; state = EMPTY }
  }
}

const idle = () => () => {}

// guests have no inbox, so nothing is asked for them
export function useInbox(enabled = true) {
  const inbox = useSyncExternalStore(enabled ? subscribe : idle, () => (enabled ? state : EMPTY))
  useEffect(() => { if (enabled && !state.loaded) refreshInbox() }, [enabled])
  return inbox
}
