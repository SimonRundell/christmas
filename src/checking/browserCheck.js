/**
 * Checks the minimum browser capabilities the app needs (DESIGN.md 4.2):
 * WebAssembly, Worker, localStorage and crypto.subtle. Runs entirely
 * synchronously and never throws.
 * @returns {{name: string, label: string, ok: boolean}[]}
 */
export function runBrowserCheck() {
  const checks = [
    { name: 'webassembly', label: 'WebAssembly', ok: typeof WebAssembly !== 'undefined' },
    { name: 'worker', label: 'Web Workers', ok: typeof Worker !== 'undefined' },
    { name: 'localStorage', label: 'Local storage', ok: checkLocalStorage() },
    { name: 'cryptoSubtle', label: 'Secure hashing (crypto.subtle)', ok: checkCryptoSubtle() },
  ]
  return checks
}

function checkLocalStorage() {
  try {
    const testKey = '__permafrost_test__'
    window.localStorage.setItem(testKey, '1')
    window.localStorage.removeItem(testKey)
    return true
  } catch {
    return false
  }
}

function checkCryptoSubtle() {
  try {
    return typeof window.crypto?.subtle?.digest === 'function'
  } catch {
    return false
  }
}
