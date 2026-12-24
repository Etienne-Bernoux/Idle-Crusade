import { MILESTONES } from './upgrades.js'

export const MAX_FIGURES = 5

export function figureCount(count) {
  if (!(count >= 1)) return 0
  return Math.min(MAX_FIGURES, String(Math.floor(count)).length)
}

export function bannerCount(count) {
  return MILESTONES.filter(m => count >= m).length
}

export function armyRanks(counts, order) {
  return order
    .map(id => ({ id, figures: figureCount(counts[id]), banners: bannerCount(counts[id]) }))
    .filter(rank => rank.figures > 0)
}
