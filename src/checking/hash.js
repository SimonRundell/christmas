/**
 * SHA-256 hashing shared by flag checking and variant selection
 * (DESIGN.md 7.5). Uses crypto.subtle where available; callers should
 * treat this as async throughout since the fallback path may need to be
 * async too once it is written.
 * @param {string} input
 * @returns {Promise<string>} lowercase hex digest
 */
export async function sha256Hex(input) {
  if (window.crypto?.subtle?.digest) {
    const bytes = new TextEncoder().encode(input)
    const digest = await window.crypto.subtle.digest('SHA-256', bytes)
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
  }
  throw new Error(
    'crypto.subtle is unavailable. This can happen on an insecure (non-HTTPS) origin. A pure-JS fallback is needed here before relying on this path (DESIGN.md 7.5).',
  )
}
