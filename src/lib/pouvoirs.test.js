import test from 'node:test'
import assert from 'node:assert/strict'
import { POUVOIRS, pouvoirsActifs, placesEnPlus } from './pouvoirs.js'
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
