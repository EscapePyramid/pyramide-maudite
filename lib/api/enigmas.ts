import type { EnigmaMetric } from "@/components/metrics-dashboard"

const STORAGE_PREFIX = "pyramide-game-"

function storageKeyFor(code: string) {
  return `${STORAGE_PREFIX}${code}`
}

export function loadMetrics(code: string): EnigmaMetric[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(storageKeyFor(code))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed?.metrics) ? (parsed.metrics as EnigmaMetric[]) : []
  } catch {
    return []
  }
}

export function persistMetrics(code: string, metrics: EnigmaMetric[]) {
  if (typeof window === "undefined") return
  try {
    const key = storageKeyFor(code)
    const raw = window.localStorage.getItem(key)
    const state = raw ? JSON.parse(raw) : {}
    window.localStorage.setItem(key, JSON.stringify({ ...state, metrics }))
  } catch {
    // best effort
  }
}
