import { BASE_CRIT_MULT, critOverflow, rollCrit } from './combat.js'
import { TROOP_ORDER } from './content.js'
import { DRAGON, dragonSize } from './dragon.js'

export const RIDER = { goldPct: 5, burnTicks: 8, rechargeMs: 2000, critCap: BASE_CRIT_MULT }

export function sanitizeRider(owned, id) {
  return owned && TROOP_ORDER.includes(id) ? id : null
}

export function pickRider(current, id) {
  return current === id ? null : id
}

export function seatedRider(bosses, rider, isUnlocked) {
  return rider && dragonSize(bosses) && isUnlocked(rider) ? rider : null
}

export function burnTicks(rider) {
  return rider === 'soldat' ? RIDER.burnTicks : DRAGON.burnTicks
}

export function burnGold(rider, reward) {
  return rider === 'paysan' && reward > 0 ? Math.max(1, Math.round(reward * RIDER.goldPct / 100)) : 0
}

export function breathMarks(rider, { armorPct = 0, critChance, critMult, critMultFactor = 1, rng = Math.random }) {
  const pierce = rider === 'chevalier' && armorPct > 0
  if (rider !== 'champion') return { pierce, boost: 1 }
  const { chance, mult } = critOverflow(critChance, critMult)
  const boost = Math.min(RIDER.critCap, Math.max(1, mult * critMultFactor))
  return { pierce, boost: rollCrit(rng, chance) ? boost : 1 }
}

export function shavedCooldown(left, activeLeft, ms = RIDER.rechargeMs) {
  return Math.max(0, Math.min(ms, left - Math.max(0, activeLeft)))
}
