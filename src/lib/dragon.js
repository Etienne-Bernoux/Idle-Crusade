import { plannedPurchase } from './economy.js'
import { milestoneMult } from './upgrades.js'

export const DRAGON = {
  cost: 100,
  baseCost: 1000000,
  dps: 12500,
  head: 10,
  breathEvery: 10,
  burnTicks: 5,
  burnMult: 2,
  sizes: [
    { id: 'dragonnet', name: 'Dragonnet', noun: 'un dragonnet', level: 1, spriteKey: 'dragon_dragonnet' },
    { id: 'drake', name: 'Drake', noun: 'un drake', level: 10, spriteKey: 'dragon_drake' },
    { id: 'grand', name: 'Grand dragon', noun: 'un grand dragon', level: 25, spriteKey: 'dragon_grand' },
  ],
}

export function buyDragon(owned, points) {
  if (owned || points < DRAGON.cost) return null
  return { points: points - DRAGON.cost }
}

export function sanitizeDragonLevel(owned, level) {
  return owned && Number.isFinite(level) && level > 0 ? Math.floor(level) : 0
}

export function dragonSize(level) {
  return DRAGON.sizes.findLast(size => level >= size.level) ?? null
}

export function nextDragonSize(level) {
  return DRAGON.sizes.find(size => level < size.level) ?? null
}

export function dragonHit(level) {
  return level > 0 ? (level + DRAGON.head) * DRAGON.dps * milestoneMult(level) : 0
}

export function feedPlan(mode, level, gold) {
  return plannedPurchase(mode, DRAGON.baseCost, level, gold)
}

export function dragonTick({ strikes, burn }, hp, burnDamage) {
  const damage = burn && hp > 0 ? burn.damage : 0
  const count = Math.min(strikes + 1, DRAGON.breathEvery)
  if (count === DRAGON.breathEvery && hp - damage > 0) {
    return { strikes: 0, burn: { damage: burnDamage(), left: DRAGON.burnTicks }, damage, breathes: true }
  }
  const rest = burn && burn.left > 1 ? { damage: burn.damage, left: burn.left - 1 } : null
  return { strikes: count, burn: rest, damage, breathes: false }
}
