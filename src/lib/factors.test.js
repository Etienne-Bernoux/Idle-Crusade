import { test } from 'node:test'
import assert from 'node:assert/strict'
import { computeHit, averageHit, armorMult, affinityMult } from './combat.js'
import { troopDmgMult } from './upgrades.js'
import { compagnonnageMult } from './compagnonnages.js'
import {
  ARMY_FACTORS, GOLD_FACTORS, GLORY_FACTORS, factorList, product, goldEarned, gloryEarned,
  tierDps, troopFactors, hitPreview, rawDamage, damageChain,
} from './factors.js'

const ORDER = ['paysan', 'soldat', 'chevalier', 'champion', 'paladin']
const TROOPS = { paysan: { dps: 2 }, soldat: { dps: 16 }, chevalier: { dps: 200 }, champion: { dps: 2000 }, paladin: { dps: 25000 } }
const TYPES = [null, 'bete', 'mortvivant', 'demon', 'ombre', 'construct']

function seeded(seed) {
  let x = seed
  return () => (x = (x * 48271) % 2147483647) / 2147483647
}

function close(a, b) {
  assert.ok(Math.abs(a - b) <= Math.max(1e-9, Math.abs(b) * 1e-9), `${a} != ${b}`)
}

function randomState(rand) {
  const counts = Object.fromEntries(ORDER.map(id => [id, rand() < 0.4 ? 0 : Math.floor(rand() * 500)]))
  const upgrades = Object.fromEntries(ORDER.map(id => [id, { entrainement: Math.floor(rand() * 6), equipement: Math.floor(rand() * 6) }]))
  const companions = rand() < 0.5 ? ['milice', 'ecuyers', 'lances'] : []
  const chain = factorList(ARMY_FACTORS, Object.fromEntries(ARMY_FACTORS.map(id => [id, rand() < 0.5 ? 1 : 0.2 + rand() * 4])))
  const surge = chain.find(f => f.id === 'surge').mult
  const args = {
    heroDps: 0,
    troopDps: tierDps(ORDER, TROOPS, counts, upgrades, companions),
    enemyType: TYPES[Math.floor(rand() * TYPES.length)],
    armorPct: rand() * 95,
    critChancePct: rand() * 150,
    critMult: 1 + rand() * 6,
    critMultFactor: rand() < 0.5 ? 1 : 0.5,
    ignoreArmor: rand() < 0.2,
    armorPen: rand() * 40,
    globalMult: product(chain.filter(f => f.id !== 'surge')),
  }
  return { counts, upgrades, companions, chain, surge, args }
}

function checkChain({ args, chain, surge }) {
  const shown = damageChain(args, chain, surge)
  if (!(shown.raw > 0)) return assert.equal(shown.total, 0)
  const rebuilt = shown.raw * product(shown.steps)
  if (averageHit(args) > 1) close(rebuilt, shown.total)
  close(shown.total, averageHit(args) * surge)
  const fought = { ...args, globalMult: args.globalMult * surge }
  const normal = computeHit({ ...fought, rng: () => 1 })
  const crit = computeHit({ ...fought, rng: () => 0 })
  const preview = hitPreview(fought)
  assert.equal(preview.normal, normal.damage)
  assert.equal(preview.crit, crit.damage)
  assert.equal(crit.damage >= 1, true)
  const armor = armorMult(args.armorPct, args.ignoreArmor, args.armorPen)
  assert.equal(normal.damage, Math.max(1, Math.round(shown.raw * product(chain) * armor)))
}

test('shown chain equals the applied hit on many random states', () => {
  const rand = seeded(7)
  for (let i = 0; i < 2000; i++) checkChain(randomState(rand))
})

test('no troop gives an empty chain', () => {
  const state = randomState(seeded(3))
  state.args.troopDps = {}
  assert.deepEqual(damageChain(state.args, state.chain, state.surge), { raw: 0, steps: [], total: 0 })
})

test('one troop, every multiplier active, against an armoured boss', () => {
  const chain = factorList(ARMY_FACTORS, Object.fromEntries(ARMY_FACTORS.map(id => [id, 1.25])))
  const args = { heroDps: 0, troopDps: { paysan: 100 }, armorPct: 60, critChancePct: 0, critMult: 3, globalMult: product(chain.filter(f => f.id !== 'surge')) }
  checkChain({ args, chain, surge: 1.25 })
  assert.equal(damageChain(args, chain, 1.25).steps.length, ARMY_FACTORS.length + 1)
})

test('inactive factors are not listed, as under a Serment that silences the tree', () => {
  const chain = factorList(ARMY_FACTORS, { tree: 1, roles: 1.1 })
  const args = { heroDps: 0, troopDps: { paysan: 100 }, critChancePct: 0, globalMult: 1.1 }
  assert.deepEqual(damageChain(args, chain, 1).steps.map(f => f.id), ['roles'])
})

test('troop factors multiply back to the troop damage the fight uses', () => {
  const rand = seeded(11)
  for (let i = 0; i < 500; i++) {
    const { counts, upgrades, companions, args } = randomState(rand)
    for (const id of ORDER) {
      const expected = counts[id] * TROOPS[id].dps * troopDmgMult(upgrades, id, counts[id]) * compagnonnageMult(companions, id, counts)
      close(args.troopDps[id], expected)
      close(counts[id] * TROOPS[id].dps * product(troopFactors(id, counts, upgrades, companions, args.enemyType)), expected * affinityMult(id, args.enemyType))
    }
    close(rawDamage(args), ORDER.reduce((s, id) => s + args.troopDps[id] * affinityMult(id, args.enemyType), 0))
  }
})

test('gold and glory shown are the gold and glory earned', () => {
  const rand = seeded(5)
  for (let i = 0; i < 1000; i++) {
    const base = 1 + Math.floor(rand() * 100000)
    const gold = factorList(GOLD_FACTORS, Object.fromEntries(GOLD_FACTORS.map(id => [id, rand() < 0.5 ? 1 : 0.2 + rand() * 3])))
    const fervor = 1 + rand() * 4
    assert.equal(goldEarned(base, gold, fervor), Math.floor(gold.reduce((v, f) => v * f.mult, base) * fervor))
    assert.ok(Math.abs(goldEarned(base, gold, fervor) - base * product(gold) * fervor) <= 1)
    const glory = factorList(GLORY_FACTORS, Object.fromEntries(GLORY_FACTORS.map(id => [id, 1 + rand()])))
    assert.ok(Math.abs(gloryEarned(base, glory) - base * product(glory)) <= 1)
  }
})
