export const DRAGON = {
  cost: 100,
  cap: 60,
  cracks: 2,
  breathEvery: 10,
  burnTicks: 5,
  burnMult: 2,
  sizes: [
    { id: 'dragonnet', name: 'Dragonnet', noun: 'un dragonnet', bosses: 3, last: 9, share: [10, 16], spriteKey: 'dragon_dragonnet' },
    { id: 'drake', name: 'Drake', noun: 'un drake', bosses: 10, last: 24, share: [20, 27], spriteKey: 'dragon_drake' },
    { id: 'grand', name: 'Grand dragon', noun: 'un grand dragon', bosses: 25, last: 60, share: [30, 40], spriteKey: 'dragon_grand' },
  ],
  eggSpriteKey: 'dragon_oeuf',
  meals: { commun: 1, rare: 3, legendaire: 10 },
  tiers: [
    { name: 'Cuivre', scales: 10 },
    { name: 'Jade', scales: 30 },
    { name: 'Saphir', scales: 75 },
    { name: 'Améthyste', scales: 150 },
    { name: 'Or', scales: 300 },
  ],
  tierShare: 4,
}

const SCALES_CAP = DRAGON.tiers.at(-1).scales

export function appetiteMult(bosses, rate) {
  return rate ** Math.min(DRAGON.cap, Math.max(0, bosses))
}

export function buyDragon(owned, points) {
  if (owned || points < DRAGON.cost) return null
  return { points: points - DRAGON.cost }
}

const count = (value, cap) => Number.isFinite(value) && value > 0 ? Math.min(cap, Math.floor(value)) : 0

export function sanitizeDragonBosses(owned, bosses, goldLevel) {
  if (!owned) return 0
  if (bosses !== undefined) return count(bosses, DRAGON.cap)
  return DRAGON.sizes.findLast(size => goldLevel >= (size.id === 'dragonnet' ? 1 : size.bosses))?.bosses ?? 0
}

export function sanitizeScales(owned, scales) {
  return owned ? count(scales, SCALES_CAP) : 0
}

export function eatBoss(owned, bosses) {
  return owned ? Math.min(DRAGON.cap, bosses + 1) : 0
}

export function dragonSize(bosses) {
  return DRAGON.sizes.findLast(size => bosses >= size.bosses) ?? null
}

export function nextDragonSize(bosses) {
  return DRAGON.sizes.find(size => bosses < size.bosses) ?? null
}

export function crackStage(bosses) {
  return Math.min(bosses, DRAGON.cracks)
}

export function scaleTier(scales) {
  return DRAGON.tiers.filter(tier => scales >= tier.scales).length
}

export function nextScaleTier(scales) {
  return DRAGON.tiers.find(tier => scales < tier.scales) ?? null
}

export function dragonShare(bosses, scales) {
  const size = dragonSize(bosses)
  if (!size) return 0
  const [from, to] = size.share
  const grown = from + Math.floor((to - from) * (Math.min(bosses, size.last) - size.bosses) / (size.last - size.bosses))
  return (grown + scaleTier(scales) * DRAGON.tierShare) / 100
}

export function dragonPart(armyHit, share) {
  return armyHit * share / (1 + share)
}

export function dragonCanEat(bosses, scales, rarity) {
  return !!dragonSize(bosses) && scales < SCALES_CAP && rarity in DRAGON.meals
}

export function feedRelic(inventory, key, bosses, scales) {
  const relic = inventory
    .filter(r => `${r.defId}:${r.rarity}` === key)
    .sort((a, b) => (a.level ?? 0) - (b.level ?? 0))[0]
  if (!relic || !dragonCanEat(bosses, scales, relic.rarity)) return null
  return {
    inventory: inventory.filter(r => r !== relic),
    scales: Math.min(SCALES_CAP, scales + DRAGON.meals[relic.rarity]),
    relic,
  }
}

export function dragonTick({ strikes, burn }, hp, burnDamage, ticks = DRAGON.burnTicks) {
  const damage = burn && hp > 0 ? burn.damage : 0
  const count = Math.min(strikes + 1, DRAGON.breathEvery)
  if (count === DRAGON.breathEvery && hp - damage > 0) {
    return { strikes: 0, burn: { damage: burnDamage(), left: ticks }, damage, breathes: true }
  }
  const rest = burn && burn.left > 1 ? { ...burn, left: burn.left - 1 } : null
  return { strikes: count, burn: rest, damage, breathes: false }
}
