/**
 * A short, positive closing line for the results PDF, chosen from a
 * few written variants by rank (DESIGN.md 8.2).
 */
const CLOSING_LINES = {
  'Snowman in Training': [
    "Every workshop starts somewhere. Permafrost is glad you turned up.",
    'The North Pole runs on people who are willing to try. That was you today.',
  ],
  'Elf Apprentice': [
    'A solid first shift. The workshop is already running a bit smoother.',
    "You've got the hang of this. A few more shifts and you'll be trusted with the good tools.",
  ],
  'Toy Workshop Technician': [
    'Real progress today. The toy line kept moving because of it.',
    "You handled the tricky bits without panicking. That's most of the job.",
  ],
  'Reindeer Wrangler': [
    'Strong work. The reindeer, notoriously picky about who they trust, approve.',
    "You're past the easy stuff now and it shows.",
  ],
  'Sleigh Navigator': [
    "Confident, steady work. Santa's route planning is in safer hands tonight.",
    'This is the kind of session that gets the sleigh off the ground on time.',
  ],
  'Chief Elf Engineer': [
    'Excellent work across the board. The workshop would hire you on the spot.',
    'Few get this far this cleanly. Properly impressive.',
  ],
  "Head of Santa's IT": [
    "Nearly everything, done properly. Santa's IT department would be lucky to have you.",
    'A near-complete sweep of the workshop. Outstanding effort.',
  ],
  'Legend of the North Pole': [
    'A clean sweep. The North Pole will be telling stories about this one.',
    'Every checkpoint, every challenge. Legend status, fairly earned.',
  ],
}

/**
 * @param {string} rankTitle one of RANK_TITLES (scoring/ranks.js)
 * @param {number} totalPoints used only to pick deterministically between variants
 * @returns {string}
 */
export function closingLineFor(rankTitle, totalPoints) {
  const variants = CLOSING_LINES[rankTitle] ?? CLOSING_LINES['Snowman in Training']
  return variants[totalPoints % variants.length]
}
