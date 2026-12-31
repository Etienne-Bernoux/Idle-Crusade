export const MILESTONES = [25, 100, 400]
export const MILESTONE_MULT = 2

export function milestoneMult(count) {
  const reached = MILESTONES.filter(m => count >= m).length
  return Math.pow(MILESTONE_MULT, reached)
}

export function nextMilestone(count) {
  return MILESTONES.find(m => count < m) ?? null
}

export const TRAINING = { mult: 1.22, rankMult: 1.5, maxLevel: 12, costFactor: 150, costGrowth: 2.1 }
export const RANK_LEVELS = [4, 8, 12]
export const RANK_ROLE_MULT = 1.38
export const LEGEND_LEVEL = 16

const OLD_DOCTRINE_ROLE_MULT = 1.5

export function trainingPrice(level, troopBaseCost, cap = TRAINING.maxLevel) {
  if (level >= cap) return null
  return Math.floor(troopBaseCost * TRAINING.costFactor * Math.pow(TRAINING.costGrowth, level))
}

export function levelOf(troopUpgrades, troopId) {
  return troopUpgrades?.[troopId] ?? 0
}

export function totalLevels(troopUpgrades) {
  return Object.values(troopUpgrades ?? {}).reduce((sum, level) => sum + level, 0)
}

export function rankAt(level) {
  return RANK_LEVELS.filter(l => level >= l).length
}

export function starsAt(level) {
  return rankAt(level) + (level >= LEGEND_LEVEL ? 1 : 0)
}

export function rankOf(troopUpgrades, troopId) {
  return rankAt(levelOf(troopUpgrades, troopId))
}

export function nextRankLevel(level) {
  return RANK_LEVELS.find(l => level < l) ?? null
}

export function trainTroop(troopUpgrades, troopId, gold, troopBaseCost, cap = TRAINING.maxLevel) {
  const level = levelOf(troopUpgrades, troopId)
  const price = trainingPrice(level, troopBaseCost, cap)
  if (price === null || gold < price) return null
  const stars = starsAt(level + 1)
  return {
    gold: gold - price,
    troopUpgrades: { ...troopUpgrades, [troopId]: level + 1 },
    evolved: stars > starsAt(level) ? stars : null,
  }
}

export function trainTroopMax(troopUpgrades, troopId, gold, troopBaseCost, cap = TRAINING.maxLevel) {
  let step = trainTroop(troopUpgrades, troopId, gold, troopBaseCost, cap)
  if (!step) return null
  let last
  let levels = 0
  let cost = 0
  let evolved = null
  while (step) {
    last = step
    cost += trainingPrice(levelOf(last.troopUpgrades, troopId) - 1, troopBaseCost, cap)
    levels += 1
    evolved = last.evolved ?? evolved
    step = trainTroop(last.troopUpgrades, troopId, last.gold, troopBaseCost, cap)
  }
  return { ...last, levels, cost, evolved }
}

export function trainingMultAt(level) {
  const stars = starsAt(level)
  return Math.pow(TRAINING.mult, level - stars) * Math.pow(TRAINING.rankMult, stars)
}

export function trainingMult(troopUpgrades, troopId) {
  return trainingMultAt(levelOf(troopUpgrades, troopId))
}

export function troopDmgMult(troopUpgrades, troopId, count) {
  return milestoneMult(count) * trainingMult(troopUpgrades, troopId)
}

export function roleUpgradeMult(troopUpgrades, troopId, oldDoctrines) {
  return Math.pow(RANK_ROLE_MULT, rankOf(troopUpgrades, troopId))
    * Math.pow(OLD_DOCTRINE_ROLE_MULT / RANK_ROLE_MULT, oldDoctrines?.[troopId] ?? 0)
}

export function sanitizeTroopUpgrades(raw, troopIds) {
  const out = {}
  for (const troopId of troopIds) {
    const level = raw?.[troopId]
    if (Number.isFinite(level) && level >= 1) out[troopId] = Math.min(Math.floor(level), LEGEND_LEVEL)
  }
  return out
}

const OLD_LINES = { entrainement: { mult: 1.3, max: 5 }, equipement: { mult: 1.4, max: 5 }, doctrine: { mult: 1, max: 3 } }
const EPSILON = 1e-9

const boughtIn = (lines, id) => Math.min(Math.max(Math.floor(Number(lines?.[id]) || 0), 0), OLD_LINES[id].max)

export function trainingFromOldLines(lines) {
  const bought = id => boughtIn(lines, id)
  const dmg = Object.keys(OLD_LINES).reduce((m, id) => m * Math.pow(OLD_LINES[id].mult, bought(id)), 1)
  let level = bought('doctrine') ? RANK_LEVELS[bought('doctrine') - 1] : 0
  while (level < TRAINING.maxLevel && trainingMultAt(level) < dmg - EPSILON) level++
  return level
}

export function doctrinesFromOldLines(raw) {
  return Object.fromEntries(Object.entries(raw ?? {})
    .map(([id, lines]) => [id, boughtIn(lines, 'doctrine')])
    .filter(([, level]) => level > 0))
}

export function sanitizeDoctrines(raw, troopIds) {
  const lines = Object.fromEntries(troopIds.map(id => [id, { doctrine: raw?.[id] }]))
  return doctrinesFromOldLines(lines)
}

export function migrateTroopUpgrades(raw) {
  return Object.fromEntries(Object.entries(raw ?? {})
    .map(([id, value]) => [id, typeof value === 'object' ? trainingFromOldLines(value) : value]))
}
