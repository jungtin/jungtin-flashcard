/* How the run of consecutive correct answers is shown */
export const STREAK_SHOWN = 10
export const STREAK_MAX = 50

const MIN_SCALE = 0.55
/* From each of these on, the effect of a correct answer gets stronger */
const TIERS = [STREAK_SHOWN, 20, 30, STREAK_MAX]

/* Size of the number, from MIN_SCALE at 10 to 1 at 50 and above. null while it is hidden */
export function streakScale(streak: number) {
  if (streak < STREAK_SHOWN) return null
  const grown = (Math.min(streak, STREAK_MAX) - STREAK_SHOWN) / (STREAK_MAX - STREAK_SHOWN)
  return MIN_SCALE + (1 - MIN_SCALE) * grown
}

/* 0 while the streak is hidden, then 1 to 4 */
export const streakTier = (streak: number) => TIERS.filter((from) => streak >= from).length
