import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MARGE_RECORD, zoneDeDepart, croisadeOuverte, butinSaute, departSauve } from './avant-garde.js'
import { ZONE_TEMPLATE, cycleOf } from './content.js'

test('sans record, le départ reste en zone 1', () => {
  for (const record of [undefined, null, NaN, -3, 0, 5, 8, 10]) assert.equal(zoneDeDepart(record), 1, String(record))
})

test('le départ est toujours une première zone de cycle, au moins MARGE_RECORD sous le record', () => {
  assert.equal(zoneDeDepart(11), 6)
  assert.equal(zoneDeDepart(15), 6)
  assert.equal(zoneDeDepart(16), 11)
  assert.equal(zoneDeDepart(17), 11)
  for (let record = 11; record < 60; record++) {
    const depart = zoneDeDepart(record)
    assert.ok(depart <= record - MARGE_RECORD, `record ${record}, départ ${depart}`)
    assert.ok(depart >= zoneDeDepart(record - 1), `record ${record} fait reculer le départ`)
    assert.equal(cycleOf(depart), cycleOf(depart - 1) + 1, `départ ${depart} au milieu d'un cycle`)
  }
})

test('partir plus loin ne dispense pas des cinq zones à jouer', () => {
  assert.equal(croisadeOuverte(4), false)
  assert.equal(croisadeOuverte(5), true)
  assert.equal(croisadeOuverte(10, 11), false)
  assert.equal(croisadeOuverte(14, 11), false)
  assert.equal(croisadeOuverte(15, 11), true)
})

test('le butin sauté est la somme exacte des vagues non jouées', () => {
  assert.equal(butinSaute(1), 0)
  const [z1] = ZONE_TEMPLATE
  const mobs = Array.from({ length: z1.waves - 1 }, (_, i) => z1.mobGold[i % z1.mobGold.length])
  assert.equal(butinSaute(2), mobs.reduce((a, b) => a + b, 0) + z1.bossGold)
  assert.ok(butinSaute(11) > butinSaute(6))
})

test('le départ relu d une sauvegarde reste entre 1 et la zone qui suit la dernière conquise', () => {
  for (const valeur of [undefined, null, NaN, 'x', 0, -4]) assert.equal(departSauve(valeur, 12), 1, String(valeur))
  assert.equal(departSauve(6, 5), 6)
  assert.equal(departSauve(6.9, 9), 6)
  assert.equal(departSauve(11, 3), 4)
  assert.equal(departSauve(11), 1)
})
