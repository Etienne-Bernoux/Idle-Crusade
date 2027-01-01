import { affinityMult, armorMult, averageHit, computeHit, critOverflow } from './combat.js'
import { milestoneMult, trainingMult, troopDmgMult } from './upgrades.js'
import { compagnonnageMult } from './compagnonnages.js'
import { clampFinite } from './economy.js'

export const BASE_FACTORS = ['skills', 'tree', 'pantheon', 'achievements', 'roles']
export const ARMY_FACTORS = [...BASE_FACTORS, 'relics', 'halo', 'banner', 'rage', 'blaze', 'surge', 'volley', 'curse', 'breach', 'charge', 'technique', 'burst', 'appetit', 'dragon']
export const STRIKE_FACTORS = [...BASE_FACTORS, 'relics', 'curse', 'breach']
export const GOLD_FACTORS = ['road', 'vow', 'curse', 'relics', 'tree', 'pantheon', 'achievements', 'biomeReward', 'biomeRule']
export const FERVOR_FACTORS = ['skills', 'surge', 'golden', 'boss']
export const GLORY_FACTORS = ['tree', 'pantheon', 'achievements', 'vow', 'march', 'feats', 'biomeReward', 'biomeRule']

export function factorList(ids, values) {
  return ids.map(id => ({ id, mult: values[id] ?? 1 }))
}

export function product(factors) {
  return factors.reduce((m, f) => m * f.mult, 1)
}

export function goldEarned(base, factors, fervor = 1) {
  return clampFinite(Math.floor(factors.reduce((v, f) => v * f.mult, base) * fervor))
}

export function gloryEarned(base, factors) {
  return clampFinite(Math.floor(factors.reduce((v, f) => v * f.mult, base)))
}

export function tierDps(order, troops, counts, upgrades, companions, alignes = counts) {
  return Object.fromEntries(order.map(id => [
    id,
    alignes[id] * troops[id].dps * troopDmgMult(upgrades, id, counts[id]) * compagnonnageMult(companions, id, counts),
  ]))
}

export function troopFactors(id, counts, upgrades, companions, enemyType) {
  return [
    { id: 'milestones', mult: milestoneMult(counts[id]) },
    { id: 'training', mult: trainingMult(upgrades, id) },
    { id: 'companions', mult: compagnonnageMult(companions, id, counts) },
    { id: 'affinity', mult: affinityMult(id, enemyType) },
  ]
}

export function hitPreview(args) {
  const { chance, mult } = critOverflow(args.critChancePct, args.critMult)
  return {
    normal: computeHit({ ...args, rng: () => 1 }).damage,
    crit: computeHit({ ...args, rng: () => 0 }).damage,
    chance,
    mult: Math.max(1, mult * (args.critMultFactor ?? 1)),
  }
}

export function rawDamage({ heroDps = 0, troopDps = {}, enemyType = null }) {
  return Object.entries(troopDps).reduce((sum, [id, dps]) => sum + dps * affinityMult(id, enemyType), heroDps)
}

export function damageChain(args, chain, surge = 1) {
  const raw = rawDamage(args)
  if (!(raw > 0)) return { raw: 0, steps: [], total: 0 }
  const armor = armorMult(args.armorPct, args.ignoreArmor, args.armorPen)
  const preview = hitPreview(args)
  const p = preview.chance / 100
  const normal = raw * args.globalMult * armor
  const critical = raw * args.globalMult * preview.mult
  const factors = [
    ...chain.filter(f => f.id !== 'surge'),
    { id: 'armor', mult: armor },
    { id: 'crits', mult: normal > 0 ? ((1 - p) * normal + p * critical) / normal : 1 },
    { id: 'surge', mult: surge },
  ]
  let total = raw
  const steps = factors.filter(f => f.mult !== 1).map(f => ({ ...f, total: total *= f.mult }))
  return { raw, steps, total: averageHit(args) * surge }
}
