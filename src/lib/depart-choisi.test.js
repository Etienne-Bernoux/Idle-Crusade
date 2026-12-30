import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DEPART_COST, buyDepart, zoneMaxDepart, bornerDepart, troupesOuvertes, bossRestants, profondeurComptee, retourOuvert } from './depart-choisi.js'
import { butinSaute } from './avant-garde.js'
import { legendeGain } from './legende.js'
import { TROOPS } from './content.js'

test('the chosen start costs 100 points, once', () => {
  assert.equal(DEPART_COST, 100)
  assert.deepEqual(buyDepart(false, 130), { points: 30 })
  assert.equal(buyDepart(false, 99), null)
  assert.equal(buyDepart(true, 500), null)
})

test('the range stops five zones under the record and never goes below zone 1', () => {
  assert.deepEqual([0, 1, 6, 7, 40].map(zoneMaxDepart), [1, 1, 1, 2, 35])
  assert.equal(zoneMaxDepart(undefined), 1)
})

test('a remembered or broken choice is clamped to the range', () => {
  assert.equal(bornerDepart(75, 40), 35)
  assert.equal(bornerDepart(20, 40), 20)
  assert.equal(bornerDepart(0, 40), 1)
  assert.equal(bornerDepart(-3, 40), 1)
  assert.equal(bornerDepart(undefined, 40), 1)
  assert.equal(bornerDepart(12.9, 40), 12)
  assert.equal(bornerDepart(12, 6), 1)
})

test('the skipped zones open the troops they would have unlocked', () => {
  assert.deepEqual(troupesOuvertes(1), ['paysan'])
  assert.deepEqual(troupesOuvertes(2), ['paysan', 'soldat'])
  assert.deepEqual(troupesOuvertes(30), ['paysan', 'soldat', 'chevalier'])
})

test('the starting gold pays for hundreds of troops at zone 30 and 75', () => {
  for (const zone of [30, 75]) {
    assert.ok(butinSaute(zone) > 100 * TROOPS.chevalier.baseCost)
  }
  assert.ok(butinSaute(75) > butinSaute(30))
})

test('skipped zones count only once five bosses are beaten in the run', () => {
  assert.equal(bossRestants(39, 40), 5)
  assert.equal(profondeurComptee(39, 40), 0)
  assert.equal(bossRestants(43, 40), 1)
  assert.equal(profondeurComptee(43, 40), 4)
  assert.equal(legendeGain(profondeurComptee(43, 40)), 0)
  assert.equal(bossRestants(44, 40), 0)
  assert.equal(profondeurComptee(44, 40), 44)
})

test('a run from zone 1 is never held back', () => {
  assert.equal(bossRestants(0, 1), 0)
  assert.equal(profondeurComptee(3, 1), 3)
})

test('une Croisade de retour reste ouverte après un départ choisi', () => {
  assert.equal(retourOuvert(true, 2), true)
  assert.equal(retourOuvert(true, 1), false)
  assert.equal(retourOuvert(false, 30), false)
})
