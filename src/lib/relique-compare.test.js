import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compareRelic, VERDICTS } from './relique-compare.js'

const dmg = (pct, contre) => (contre ? { type: 'dmg', pct, contre } : { type: 'dmg', pct })

test('an empty slot takes any relic', () => {
  assert.equal(compareRelic(dmg(1), null), 'libre')
})

test('the same effect is compared on its percentage', () => {
  assert.equal(compareRelic(dmg(20), dmg(10)), 'mieux')
  assert.equal(compareRelic(dmg(10), dmg(20)), 'moins')
  assert.equal(compareRelic(dmg(10), dmg(10)), 'egal')
})

test('another effect or another target is not ranked', () => {
  assert.equal(compareRelic({ type: 'gold', pct: 90 }, dmg(10)), 'autre')
  assert.equal(compareRelic(dmg(90, 'boss'), dmg(10)), 'autre')
  assert.equal(compareRelic(dmg(90), dmg(10, 'boss')), 'autre')
})

test('every verdict has a sign and a word', () => {
  assert.ok(Object.values(VERDICTS).every(v => v.signe && v.texte))
})
