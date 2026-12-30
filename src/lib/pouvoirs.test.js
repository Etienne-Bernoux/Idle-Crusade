import test from 'node:test'
import assert from 'node:assert/strict'
import { POUVOIRS, pouvoirsActifs, placesEnPlus, sommeilDuPouvoir } from './pouvoirs.js'
import { RELIQUE_SLOTS } from './reliques.js'

const portees = rarity => Object.fromEntries(RELIQUE_SLOTS.map(slot => [slot, { rarity }]))

test('each slot carries one power, read on a worn mythic', () => {
  assert.deepEqual(RELIQUE_SLOTS.map(slot => POUVOIRS[slot].id), ['plaie', 'gel', 'places', 'reserve'])
  assert.deepEqual([...pouvoirsActifs(portees('mythique'))], ['plaie', 'gel', 'places', 'reserve'])
  assert.deepEqual([...pouvoirsActifs(portees('legendaire'))], [])
  assert.deepEqual([...pouvoirsActifs({ arme: null, banniere: { rarity: 'mythique' } })], ['places'])
  assert.deepEqual([...pouvoirsActifs()], [])
})

test('a closed slot and an Oath put the powers to sleep', () => {
  assert.deepEqual([...pouvoirsActifs(portees('mythique'), RELIQUE_SLOTS.slice(0, 1))], ['plaie'])
  assert.deepEqual([...pouvoirsActifs(portees('mythique'), RELIQUE_SLOTS, 'solde')], [])
})

test('only the banner power adds places', () => {
  assert.equal(placesEnPlus(pouvoirsActifs(portees('mythique'))), 100)
  assert.equal(placesEnPlus(pouvoirsActifs(portees('legendaire'))), 0)
})

test('a power sleeps in every turn that lacks its rule, and under any Oath', () => {
  assert.equal(sommeilDuPouvoir('arme', 16), null)
  assert.equal(sommeilDuPouvoir('banniere', 21), null)
  assert.equal(sommeilDuPouvoir('arme', 4), 'dort jusqu\'à la zone 16')
  assert.equal(sommeilDuPouvoir('arme', 1), 'dort jusqu\'à la zone 16')
  assert.equal(sommeilDuPouvoir('arme', Infinity), null)
  assert.equal(sommeilDuPouvoir('arme', 2 ** 60), null)
  assert.equal(sommeilDuPouvoir('arme', 'x'), null)
  assert.equal(sommeilDuPouvoir('banniere', 4), 'dort jusqu\'à la zone 11')
  assert.equal(sommeilDuPouvoir('banniere', 16), 'dort jusqu\'à la zone 21')
  assert.equal(sommeilDuPouvoir('amulette', 26), 'dort jusqu\'à la zone 31')
  for (const serment of ['pelerin', 'mains', 'solde']) assert.equal(sommeilDuPouvoir('armure', 16, serment), 'ton Serment le fait dormir')
})
