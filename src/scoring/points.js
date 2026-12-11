/**
 * Points (DESIGN.md 6.1, 6.2).
 * Points for a challenge = base x (sum of passed checkpoint weights / 100) x (1 - hint penalty).
 */

/**
 * @param {{basePoints: number, checkpointMeta: {id: string, weight: number}[]}} challenge
 * @param {{passedCheckpoints: string[], hintsUsed: number}} progress
 * @param {number[]} hintPenaltyPct e.g. [0, 10, 25, 50], indexed by hints used
 * @returns {number}
 */
export function pointsForChallenge(challenge, progress, hintPenaltyPct) {
  const passedWeight = challenge.checkpointMeta
    .filter((checkpoint) => progress.passedCheckpoints.includes(checkpoint.id))
    .reduce((sum, checkpoint) => sum + checkpoint.weight, 0)
  const penaltyIndex = Math.min(progress.hintsUsed, hintPenaltyPct.length - 1)
  const penaltyPct = hintPenaltyPct[penaltyIndex] ?? 0
  const raw = challenge.basePoints * (passedWeight / 100) * (1 - penaltyPct / 100)
  return Math.round(raw)
}

/**
 * @param {object[]} challenges generated challenge list
 * @param {Object<string, {passedCheckpoints: string[], hintsUsed: number}>} challengeProgressById
 * @param {number[]} hintPenaltyPct
 * @returns {{total: number, core: number, bonus: number, perChallenge: Object<string, number>}}
 */
export function totalPoints(challenges, challengeProgressById, hintPenaltyPct) {
  let core = 0
  let bonus = 0
  const perChallenge = {}
  for (const challenge of challenges) {
    const progress = challengeProgressById[challenge.id]
    const points = progress ? pointsForChallenge(challenge, progress, hintPenaltyPct) : 0
    perChallenge[challenge.id] = points
    if (challenge.tier === 'bonus') bonus += points
    else core += points
  }
  return { total: core + bonus, core, bonus, perChallenge }
}
