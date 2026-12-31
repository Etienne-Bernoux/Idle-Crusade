import { ROLES, roleName, techniqueLine } from './roles.js'
import { RANK_LEVELS, RANK_ROLE_MULT, TRAINING, nextRankLevel, rankAt, rankOf, starsAt, trainingMultAt } from './upgrades.js'

export function techniquesOf(counts = {}, troopUpgrades = {}) {
  const out = {}
  for (const [id, role] of Object.entries(ROLES)) {
    const rank = rankOf(troopUpgrades, id)
    if (rank > 0 && counts[id] > 0) out[role.technique.kind] = { id, value: role.technique.values[rank - 1] }
  }
  return out
}

export const NO_BLOW = { struck: [], mult: 1, pierce: false, crit: false }

const falls = (technique, beat) => !!technique && beat % technique.value === 0

export function techniqueBlow(techniques, { beat, strikes, isBoss, armorPct }) {
  const { sureCrit, volley, opener, judgment } = techniques
  const struck = []
  let mult = 1
  let pierce = false
  let crit = false
  if (falls(sureCrit, beat)) {
    crit = true
    struck.push(sureCrit.id)
  }
  if (falls(volley, beat)) {
    mult *= 2
    struck.push(volley.id)
  }
  if (opener && armorPct > 0 && strikes < opener.value) {
    pierce = true
    struck.push(opener.id)
  }
  if (judgment && isBoss) mult *= 1 + judgment.value / 100
  return { struck, mult, pierce, crit }
}

export function withBlow(args, blow) {
  return {
    ...args,
    ignoreArmor: args.ignoreArmor || blow.pierce,
    critChancePct: blow.crit ? Math.max(100, args.critChancePct) : args.critChancePct,
  }
}

export function finished(techniques, hp, hpMax) {
  return !!techniques.finish && hp > 0 && hp <= hpMax * techniques.finish.value / 100
}

const gainPct = mult => Math.round((mult - 1) * 100)

export function trainingView(troopId, level, cap = TRAINING.maxLevel) {
  const rank = rankAt(level)
  const at = nextRankLevel(level)
  return {
    level,
    rank,
    name: roleName(troopId, rank),
    effect: techniqueLine(troopId, rank),
    pips: Array.from({ length: cap > TRAINING.maxLevel ? cap - 1 : cap }, (_, i) => ({ done: i < level, star: RANK_LEVELS.includes(i + 1) })),
    gain: level < cap ? gainPct(trainingMultAt(level + 1) / trainingMultAt(level)) : null,
    evolves: level < cap && starsAt(level + 1) > starsAt(level),
    next: at && {
      missing: at - level,
      name: roleName(troopId, rank + 1),
      effect: techniqueLine(troopId, rank + 1),
      roleGain: gainPct(RANK_ROLE_MULT),
    },
  }
}
