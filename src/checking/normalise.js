/**
 * Flag answer normalisation modes (DESIGN.md 5.4). Mirrored exactly in
 * tools/build_challenges.py's NORMALISE_MODES - keep both in sync.
 * @param {string} raw
 * @param {'exact'|'trim'|'lower'|'digits'|'words'} mode
 * @returns {string}
 */
export function normaliseAnswer(raw, mode) {
  switch (mode) {
    case 'exact':
      return raw
    case 'trim':
      return raw.trim()
    case 'lower':
      return raw.trim().toLowerCase()
    case 'digits':
      return raw.replace(/\D+/g, '')
    case 'words':
      return raw
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .map((word) => word.replace(/[^a-z0-9]/g, ''))
        .join(' ')
        .trim()
    default:
      throw new Error(`Unknown normalisation mode: ${mode}`)
  }
}
