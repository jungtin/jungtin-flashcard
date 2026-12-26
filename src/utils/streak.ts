/* How the run of consecutive correct answers is shown */
export const STREAK_SHOWN = 1
export const FLAME_FROM = 5
export const STREAK_MAX = 50

const MIN_SCALE = 0.5
/* From each of these on, a correct answer drops a medal, stronger every time. Below, it throws emoji */
const TIERS = [10, 20, 30, STREAK_MAX]

/* Size of the number, from MIN_SCALE at 1 to 1 at 50 and above. null while it is hidden */
export function streakScale(streak: number) {
  if (streak < STREAK_SHOWN) return null
  const grown = (Math.min(streak, STREAK_MAX) - STREAK_SHOWN) / (STREAK_MAX - STREAK_SHOWN)
  return MIN_SCALE + (1 - MIN_SCALE) * grown
}

/* 0 below the first medal, then 1 to 4 */
export const streakTier = (streak: number) => TIERS.filter((from) => streak >= from).length
