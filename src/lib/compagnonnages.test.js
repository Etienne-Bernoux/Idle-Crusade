import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  COMPAGNONNAGES, SEUIL_COMPAGNONNAGE, GAIN_AINE, GAIN_CADET,
  gainCompagnon, compagnonnageMult, compagnonnageReuni, buyCompagnonnage, sanitizeCompagnonnages,
} from './compagnonnages.js'
import { TROOP_ORDER } from './content.js'

test('chaque paire est unique, nommée et ne lie que deux troupes existantes', () => {
  const paires = COMPAGNONNAGES.map(c => [...c.troupes].sort().join('+'))
  assert.equal(new Set(paires).size, COMPAGNONNAGES.length)
  assert.equal(new Set(COMPAGNONNAGES.map(c => c.name)).size, COMPAGNONNAGES.length)
  for (const c of COMPAGNONNAGES) {
    assert.equal(c.troupes.length, 2)
    assert.notEqual(c.troupes[0], c.troupes[1])
    for (const t of c.troupes) assert.ok(TROOP_ORDER.includes(t), t)
  }
})

test('chaque troupe, le Paysan compris, a au moins un compagnonnage', () => {
  for (const troupe of TROOP_ORDER) assert.ok(COMPAGNONNAGES.some(c => c.troupes.includes(troupe)), troupe)
})

test('l aîné est toujours la troupe la moins avancée de la paire', () => {
  for (const c of COMPAGNONNAGES) {
    assert.ok(TROOP_ORDER.indexOf(c.troupes[0]) < TROOP_ORDER.indexOf(c.troupes[1]), c.id)
  }
})

test('le gain de l aîné suit le nombre du cadet et plafonne', () => {
  assert.equal(gainCompagnon('milice', 'paysan', { soldat: 0 }), 0)
  assert.equal(gainCompagnon('milice', 'paysan', { soldat: 15 }), 15 * GAIN_AINE.parCompagnon)
  assert.equal(gainCompagnon('milice', 'paysan', { soldat: 100000 }), GAIN_AINE.max)
})

test('le cadet gagne aussi, beaucoup moins', () => {
  assert.equal(gainCompagnon('milice', 'soldat', { paysan: 15 }), 15 * GAIN_CADET.parCompagnon)
  assert.equal(gainCompagnon('milice', 'soldat', { paysan: 100000 }), GAIN_CADET.max)
  assert.ok(GAIN_CADET.max < GAIN_AINE.max)
})

test('seules les deux troupes liées sont renforcées', () => {
  const counts = { paysan: 40, soldat: 15, chevalier: 30, champion: 30, paladin: 30 }
  assert.ok(compagnonnageMult(['milice'], 'paysan', counts) > 1)
  assert.ok(compagnonnageMult(['milice'], 'soldat', counts) > 1)
  for (const autre of ['chevalier', 'champion', 'paladin']) {
    assert.equal(compagnonnageMult(['milice'], autre, counts), 1)
    assert.equal(gainCompagnon('milice', autre, counts), 0)
  }
})

test('deux compagnonnages d une même troupe s additionnent', () => {
  const counts = { paysan: 20, soldat: 10, chevalier: 15 }
  assert.equal(compagnonnageMult(['milice', 'ecuyers'], 'paysan', counts),
    1 + 10 * GAIN_AINE.parCompagnon + 15 * GAIN_AINE.parCompagnon)
})

test('le seuil demande les deux troupes', () => {
  const s = SEUIL_COMPAGNONNAGE
  assert.equal(compagnonnageReuni('milice', { paysan: s, soldat: s }), true)
  assert.equal(compagnonnageReuni('milice', { paysan: s - 1, soldat: s }), false)
  assert.equal(compagnonnageReuni('milice', { paysan: s, soldat: s - 1 }), false)
  assert.equal(compagnonnageReuni('inconnu', { paysan: s, soldat: s }), false)
})

test('l achat paie une fois, et refuse sans or, sans troupes ou en double', () => {
  const counts = { paysan: 50, soldat: 50 }
  const { price } = COMPAGNONNAGES[0]
  assert.deepEqual(buyCompagnonnage([], 'milice', price + 7, counts), { gold: 7, compagnonnages: ['milice'] })
  assert.equal(buyCompagnonnage([], 'milice', price - 1, counts), null)
  assert.equal(buyCompagnonnage(['milice'], 'milice', price, counts), null)
  assert.equal(buyCompagnonnage([], 'milice', price, { paysan: 50 }), null)
  assert.equal(buyCompagnonnage([], 'inconnu', price, counts), null)
})

test('une sauvegarde abîmée ne garde que les compagnonnages connus, une fois chacun', () => {
  assert.deepEqual(sanitizeCompagnonnages(undefined), [])
  assert.deepEqual(sanitizeCompagnonnages({ milice: true }), [])
  assert.deepEqual(sanitizeCompagnonnages(['ecuyers', 'nimporte', 'milice', 'milice']), ['milice', 'ecuyers'])
})
