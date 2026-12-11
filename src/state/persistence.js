/**
 * localStorage persistence for Progress state (DESIGN.md 7.3).
 * All storage access is wrapped in try/catch: storage can be missing,
 * full, or blocked (private browsing, locked-down college policy).
 */

export const STORAGE_KEY = 'operation-permafrost:progress:v1'
export const SCHEMA_VERSION = 1

/**
 * Load persisted progress from localStorage.
 * @returns {object|null} the parsed progress, or null if absent/invalid.
 */
export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed?.version !== SCHEMA_VERSION) return null
    return parsed
  } catch {
    return null
  }
}

/**
 * Persist progress to localStorage. Silently no-ops on failure.
 * @param {object} progress
 */
export function saveProgress(progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Storage unavailable or full: progress for this session just won't
    // survive a reload. The export/import flow (Results page) is the
    // safety net (DESIGN.md 7.3).
  }
}

/**
 * Debounce a save-like function by `wait` ms.
 * @param {(...args: any[]) => void} fn
 * @param {number} [wait]
 * @returns {(...args: any[]) => void}
 */
export function debounce(fn, wait = 500) {
  let timer = null
  return (...args) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => fn(...args), wait)
  }
}
