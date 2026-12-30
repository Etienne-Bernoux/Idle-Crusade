import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TROOP_ORDER, TROOPS } from './content.js'
import { troopDmgMult } from './upgrades.js'
import { reglesDe, placer, basculerRepos, forceAlignee, tresorDuBoss, sanitizeRepos, recalerRoles } from './regles.js'
import { voieEffects } from './route.js'

const ARMEE = { paysan: 383, soldat: 143, chevalier: 137, champion: 124, paladin: 6 }
const total = counts => TROOP_ORDER.reduce((s, id) => s + counts[id], 0)

test('the rules cycle every three turns from zone 11, and the limit grows with depth', () => {
  assert.deepEqual([1, 10, 11, 15, 16, 21, 26, 36, 41].map(zone => reglesDe(zone).limite), [null, null, 400, 400, null, 1200, 1600, 2400, 2800])
  assert.deepEqual(reglesDe(10).ids, [])
  assert.deepEqual([11, 16, 21, 26, 31, 36].map(zone => reglesDe(zone).ids.join('+')), ['armee', 'sablier', 'armee+sablier', 'armee', 'sablier', 'armee+sablier'])
  assert.deepEqual([15, 16, 21].map(zone => reglesDe(zone).sable), [null, { ticks: 15, ticksBoss: 75 }, { ticks: 15, ticksBoss: 75 }])
})

test('an Oath puts the rules to sleep', () => {
  assert.deepEqual(reglesDe(15, 'solde'), { ids: [], limite: null, sable: null })
  assert.equal(tresorDuBoss(15, 'solde'), false)
})

test('the strongest troops fight first', () => {
  assert.deepEqual(placer(ARMEE, 400), { paladin: 6, champion: 124, chevalier: 137, soldat: 133, paysan: 0 })
})

test('a troop sent to camp frees its places', () => {
  assert.deepEqual(placer(ARMEE, 400, ['chevalier']), { paladin: 6, champion: 124, chevalier: 0, soldat: 143, paysan: 127 })
})

test('everyone fights when the army is smaller than the field, or without a limit', () => {
  const petite = { paysan: 20, soldat: 3, chevalier: 0, champion: 0, paladin: 0 }
  assert.deepEqual({ ...placer(petite, 400) }, petite)
  assert.equal(placer(ARMEE, null, ['chevalier']), ARMEE)
})

test('the field is never emptied', () => {
  const seul = { paysan: 20, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }
  assert.equal(basculerRepos(seul, [], 'paysan'), null)
  assert.equal(basculerRepos(ARMEE, ['paladin', 'champion', 'chevalier', 'soldat'], 'paysan'), null)
  assert.deepEqual(basculerRepos(ARMEE, [], 'chevalier'), ['chevalier'])
  assert.deepEqual(basculerRepos(ARMEE, ['chevalier'], 'chevalier'), [])
  assert.equal(total(placer(ARMEE, 400, [...TROOP_ORDER])), 400)
})

test('a saved camp is cleaned', () => {
  assert.deepEqual(sanitizeRepos(undefined, ARMEE), [])
  assert.deepEqual(sanitizeRepos('chevalier', ARMEE), [])
  assert.deepEqual(sanitizeRepos(['dragon', 'chevalier', 3], ARMEE), ['chevalier'])
  assert.deepEqual(sanitizeRepos([...TROOP_ORDER], ARMEE), [])
})

test('a recalled troop strikes with the milestone of everyone owned', () => {
  const counts = { paysan: 383, soldat: 0, chevalier: 0, champion: 0, paladin: 273 }
  const sans = forceAlignee({ troops: TROOPS, counts, limite: 400, repos: ['paladin'], upgrades: {}, companions: [] })
  assert.equal(sans, 383 * TROOPS.paysan.dps * troopDmgMult({}, 'paysan', 383))
  const avec = forceAlignee({ troops: TROOPS, counts, limite: 400, repos: [], upgrades: {}, companions: [] })
  assert.equal(avec - 273 * TROOPS.paladin.dps * troopDmgMult({}, 'paladin', 273), 127 * TROOPS.paysan.dps * troopDmgMult({}, 'paysan', 383))
})

test('the boss closing a ruled turn gives the treasure', () => {
  assert.deepEqual([10, 14, 15, 20].map(zone => tresorDuBoss(zone)), [false, false, true, true])
})

test('a change of roles moves the crit and army shares of the fight with it', () => {
  const avant = { critChance: 20, critMultBonus: 1, armyDmgPct: 100 }
  const apres = { critChance: 5, critMultBonus: 0.5, armyDmgPct: 50 }
  const combat = { critChance: 30, critMult: 3, baseDmgMult: 4 }
  assert.deepEqual(recalerRoles(combat, avant, apres), { critChance: 15, critMult: 2.5, baseDmgMult: 3 })
})

test('the camp call adds a hundred places per turn, after the narrow pass', () => {
  const places = (zone, marche = {}) => reglesDe(zone, null, { ...marche, placesEnPlus: 100 }).limite
  assert.deepEqual([11, 21, 26].map(zone => places(zone)), [500, 1500, 2000])
  assert.equal(places(12, voieEffects('etroit')), 450)
  assert.equal(places(10), null)
  assert.equal(places(16), null)
  assert.equal(reglesDe(11, 'solde', { placesEnPlus: 100 }).limite, null)
  assert.equal(reglesDe(11, null, { placesEnPlus: 0 }).limite, 400)
})
