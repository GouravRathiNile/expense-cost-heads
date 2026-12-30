import { useEffect, useSyncExternalStore } from 'react'
import { getBadgeCounts } from '../services/Common/common'

// Tiny shared store so Home and Sidebar use one request. Call refreshBadges() after save/approve.
let counts = {}
let loaded = false
let inflight = null
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

export function refreshBadges() {
  inflight ??= getBadgeCounts()
    .then((c) => {
      counts = c || {}
      loaded = true
      emit()
    })
    .catch(() => {})
    .finally(() => {
      inflight = null
    })
  return inflight
}

export default function useBadgeCounts() {
  const snapshot = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => counts,
    () => counts,
  )
  useEffect(() => {
    if (!loaded) refreshBadges()
  }, [])
  return snapshot
}
