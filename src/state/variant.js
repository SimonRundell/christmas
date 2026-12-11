import { sha256Hex } from '../checking/hash'
import { siteConfig } from '../config'

/**
 * Normalise a student's name for variant selection (DESIGN.md 7.6):
 * trimmed, lowercased, runs of whitespace collapsed.
 * @param {string} name
 * @returns {string}
 */
export function normaliseName(name) {
  return name.trim().toLowerCase().replace(/\s+/g, ' ')
}

/**
 * Derive a student's variant index deterministically from their name
 * and the build salt (DESIGN.md 7.6), so the same student always gets
 * the same data. The single source of truth for this derivation: the
 * Start page uses it to assign a variant, and the Verify page uses it
 * to flag a code whose variant does not match its claimed name.
 * @param {string} name
 * @returns {Promise<number>}
 */
export async function chooseVariant(name) {
  const hash = await sha256Hex(`${siteConfig.salt}|variant|${normaliseName(name)}`)
  const slice = hash.slice(0, 8)
  return parseInt(slice, 16) % siteConfig.variantCount
}
