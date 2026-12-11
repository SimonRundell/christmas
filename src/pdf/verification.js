import { deflateSync, inflateSync, strToU8, strFromU8 } from 'fflate'
import qrcode from 'qrcode-generator'
import { getVariant } from '../data/challenges'
import { pointsForChallenge, totalPoints } from '../scoring/points'
import { chooseVariant } from '../state/variant'

/**
 * A small QR code for `text`, as an SVG data URI (DESIGN.md 8.2),
 * usable directly as an `<Image>` source in @react-pdf/renderer, which
 * supports svg+xml but not the gif this library's own createDataURL
 * produces.
 * @param {string} text
 * @returns {string}
 */
export function buildQrDataUri(text) {
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()
  const svg = qr.createSvgTag({ cellSize: 4, margin: 4 })
  return `data:image/svg+xml;base64,${btoa(svg)}`
}

/**
 * Verification code format (DESIGN.md 8.3). Bumped only if the payload
 * shape changes in a way that breaks decoding older codes.
 */
export const BUILD_VERSION = 1

/** Base64url (no padding), for a Uint8Array. */
function toBase64Url(bytes) {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** Reverses toBase64Url. */
function fromBase64Url(text) {
  const padded = text.replace(/-/g, '+').replace(/_/g, '/')
  const withPadding = padded + '='.repeat((4 - (padded.length % 4)) % 4)
  const binary = atob(withPadding)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

/**
 * Builds the compact verification payload for a student's progress.
 * @param {object} progress the Progress state (ProgressContext)
 * @param {object[]} challenges the full challenge list (data/challenges.js)
 * @param {number[]} hintPenaltyPct config
 * @param {number} generatedAt ms epoch; must match the PDF's own "Generated:" timestamp
 * @returns {object}
 */
export function buildPayload(progress, challenges, hintPenaltyPct, generatedAt) {
  const { total } = totalPoints(challenges, progress.challenges, hintPenaltyPct)
  const challengeEntries = []

  challenges.forEach((challenge, index) => {
    const challengeProgress = progress.challenges[challenge.id]
    if (!challengeProgress || !challengeProgress.firstOpenedAt) return
    const variant = getVariant(challenge, progress.variant ?? 0)
    let checkpointMask = 0
    variant.checkpoints.forEach((checkpoint, bit) => {
      if (challengeProgress.passedCheckpoints.includes(checkpoint.id)) checkpointMask |= 1 << bit
    })
    challengeEntries.push([
      index,
      checkpointMask,
      challengeProgress.hintsUsed,
      challengeProgress.attempts,
      challengeProgress.activeSeconds,
    ])
  })

  return {
    v: BUILD_VERSION,
    name: progress.student?.name ?? '',
    group: progress.student?.group ?? '',
    variant: progress.variant ?? 0,
    startedAt: Math.floor((progress.student?.startedAt ?? generatedAt) / 1000),
    generatedAt: Math.floor(generatedAt / 1000),
    totalPoints: total,
    challenges: challengeEntries,
  }
}

/**
 * Encodes a verification payload: compact JSON -> deflate -> base64url,
 * then `.` and the first 16 hex characters of sha256(payload + salt).
 * @param {object} payload from buildPayload
 * @param {string} salt
 * @returns {Promise<string>}
 */
export async function encodeVerificationCode(payload, salt) {
  const json = JSON.stringify(payload)
  const compressed = deflateSync(strToU8(json))
  const body = toBase64Url(compressed)
  const digest = await crypto.subtle.digest('SHA-256', strToU8(json + salt))
  const checksum = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 16)
  return `${body}.${checksum}`
}

/**
 * Decodes a verification code back into its payload, and reports
 * whether the checksum (and therefore the payload) matches what the
 * given salt would have produced.
 * @param {string} code
 * @param {string} salt
 * @returns {Promise<{payload: object|null, checksumOk: boolean, error: string|null}>}
 */
export async function decodeVerificationCode(code, salt) {
  const trimmed = code.trim()
  const lastDot = trimmed.lastIndexOf('.')
  if (lastDot === -1) {
    return { payload: null, checksumOk: false, error: 'That does not look like a verification code.' }
  }
  const body = trimmed.slice(0, lastDot)
  const checksum = trimmed.slice(lastDot + 1)

  let json
  try {
    json = strFromU8(inflateSync(fromBase64Url(body)))
  } catch {
    return { payload: null, checksumOk: false, error: 'That code could not be decoded.' }
  }

  let payload
  try {
    payload = JSON.parse(json)
  } catch {
    return { payload: null, checksumOk: false, error: 'That code decoded to something unreadable.' }
  }

  const digest = await crypto.subtle.digest('SHA-256', strToU8(json + salt))
  const expectedChecksum = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 16)

  return { payload, checksumOk: checksum === expectedChecksum, error: null }
}

/**
 * Rebuilds a breakdown table and recomputed totals from a decoded
 * payload, using the public scoring rules (DESIGN.md 8.3, 8.4).
 * @param {object} payload from decodeVerificationCode
 * @param {object[]} challenges the full challenge list
 * @param {number[]} hintPenaltyPct config
 */
export function rebuildFromPayload(payload, challenges, hintPenaltyPct) {
  const rows = payload.challenges.map(([index, checkpointMask, hintsUsed, attempts, activeSeconds]) => {
    const challenge = challenges[index]
    if (!challenge) {
      return { id: `unknown-${index}`, title: `Unknown challenge (index ${index})`, tier: '?', hintsUsed, attempts, activeSeconds, points: 0 }
    }
    const variant = getVariant(challenge, payload.variant ?? 0)
    const passedCheckpoints = variant.checkpoints.filter((_, bit) => (checkpointMask & (1 << bit)) !== 0)
    const solved = passedCheckpoints.length === variant.checkpoints.length
    const fakeProgress = {
      passedCheckpoints: passedCheckpoints.map((c) => c.id),
      hintsUsed,
      attempts,
      activeSeconds,
      status: solved ? 'solved' : passedCheckpoints.length > 0 ? 'partial' : 'open',
    }
    return {
      id: challenge.id,
      title: challenge.title,
      tier: challenge.tier,
      status: fakeProgress.status,
      checkpointsPassed: passedCheckpoints.length,
      checkpointsTotal: variant.checkpoints.length,
      hintsUsed,
      attempts,
      activeSeconds,
      points: pointsForChallenge(challenge, fakeProgress, hintPenaltyPct),
    }
  })
  const recomputedTotal = rows.reduce((sum, row) => sum + row.points, 0)
  return { rows, recomputedTotal }
}

/**
 * Plausibility flags for the verify page (DESIGN.md 8.4). Tamper-
 * evident, not tamper-proof: these are hints for a human, not proof.
 * @returns {Promise<string[]>} plain-English flags, empty if nothing stood out
 */
export async function plausibilityFlags(payload, rows, recomputedTotal) {
  const flags = []

  if (payload.name) {
    const expectedVariant = await chooseVariant(payload.name)
    if (expectedVariant !== payload.variant) {
      flags.push(
        `The variant in the code (${payload.variant}) does not match the variant this name would derive (${expectedVariant}).`,
      )
    }
  }

  if (payload.totalPoints !== recomputedTotal) {
    flags.push(
      `The points recorded in the code (${payload.totalPoints}) do not match the points recomputed from its own data (${recomputedTotal}).`,
    )
  }
  if (payload.generatedAt < payload.startedAt) {
    flags.push('The code was generated before the recorded start time.')
  }
  for (const row of rows) {
    if (row.status === 'solved' && row.attempts === 0) {
      flags.push(`"${row.title}" is marked solved with zero recorded attempts.`)
    }
    if (row.status === 'solved' && row.tier === 'hard' && row.activeSeconds < 60) {
      flags.push(`"${row.title}" (hard) is marked solved after only ${row.activeSeconds}s of active time.`)
    }
    if (row.attempts >= 15) {
      flags.push(`"${row.title}" has an unusually high number of attempts (${row.attempts}).`)
    }
  }
  return flags
}
