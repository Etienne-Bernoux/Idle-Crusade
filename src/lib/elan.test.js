import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ELANS, elanTicks, elanNeuf, elanEffets, elanSuivant, elanRepris } from './elan.js'
import { activeEffects } from './actives.js'

test('each surge multiplies one thing only', () => {
  assert.deepEqual(elanEffets(elanNeuf('marche', 800)), { goldMult: 5, dmgMult: 1 })
  assert.deepEqual(elanEffets(elanNeuf('ban', 800)), { goldMult: 1, dmgMult: 4 })
  assert.deepEqual(elanEffets(null), { goldMult: 1, dmgMult: 1 })
})

test('a surge lasts its duration in ticks then disappears', () => {
  let elan = elanNeuf('ban', 800)
  let ticks = 0
  while (elan) {
    ticks += 1
    elan = elanSuivant(elan)
  }
  assert.equal(ticks, 20)
  assert.equal(elanTicks('marche', 800), 30)
})

test('surges stack with the active abilities', () => {
  const actifs = activeEffects({ warcry: { active: true }, ferveur: { active: true } })
  assert.equal(elanEffets(elanNeuf('ban', 800)).dmgMult * actifs.dmgMult, 8)
  assert.equal(elanEffets(elanNeuf('marche', 800)).goldMult * actifs.goldMult, 15)
})

test('a surge exposes gold and army multipliers, never a click one', () => {
  for (const id of Object.keys(ELANS)) assert.deepEqual(Object.keys(elanEffets(elanNeuf(id, 800))), ['goldMult', 'dmgMult'])
})

test('a saved surge is restored but never extended or invented', () => {
  assert.deepEqual(elanRepris({ id: 'ban', ticks: 7 }, 800), { id: 'ban', ticks: 7 })
  assert.deepEqual(elanRepris({ id: 'ban', ticks: 9999 }, 800), { id: 'ban', ticks: 20 })
  for (const brut of [undefined, null, {}, { id: 'toString', ticks: 3 }, { id: 'ban', ticks: 0 }, { id: 'ban' }]) {
    assert.equal(elanRepris(brut, 800), null)
  }
})

test('a resumed surge keeps the length the banner bearer gave it', () => {
  assert.deepEqual(elanRepris({ id: 'ban', ticks: 9999 }, 800, 50), { id: 'ban', ticks: 30 })
  assert.deepEqual(elanRepris({ id: 'ban', ticks: 25 }, 800, 50), { id: 'ban', ticks: 25 })
  assert.deepEqual(elanRepris({ id: 'ban', ticks: 25 }, 800), { id: 'ban', ticks: 20 })
})
