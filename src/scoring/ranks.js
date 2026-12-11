/**
 * Rank titles (DESIGN.md 6.3), in the same order as config.rankThresholdsPct.
 */
export const RANK_TITLES = [
  'Snowman in Training',
  'Elf Apprentice',
  'Toy Workshop Technician',
  'Reindeer Wrangler',
  'Sleigh Navigator',
  'Chief Elf Engineer',
  "Head of Santa's IT",
  'Legend of the North Pole',
]

/**
 * @param {number} corePoints points from core (non-bonus) challenges only
 * @param {number} coreMaxPoints
 * @param {number[]} rankThresholdsPct ascending, same length as RANK_TITLES
 * @returns {{title: string, percent: number}}
 */
export function rankFor(corePoints, coreMaxPoints, rankThresholdsPct) {
  const percent = coreMaxPoints > 0 ? (corePoints / coreMaxPoints) * 100 : 0
  let title = RANK_TITLES[0]
  for (let i = 0; i < rankThresholdsPct.length; i += 1) {
    if (percent >= rankThresholdsPct[i]) title = RANK_TITLES[i]
  }
  return { title, percent }
}
