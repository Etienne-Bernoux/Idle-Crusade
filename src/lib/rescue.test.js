import test from 'node:test'
import assert from 'node:assert/strict'
import { rescueSlot, rescueSlots, setSingleBuy, withSingleBuy } from './rescue.js'
import { EXPORT_PREFIX, exportSave, parseImport, serialize, slotKey } from './save.js'

const stored = (o = {}) => JSON.stringify(serialize({ gold: 12, currentZone: 340, buyMode: 'max', savedAt: 1, ...o }))

function device(content, { full = false } = {}) {
  const store = new Map(Object.entries(content))
  globalThis.localStorage = {
    getItem: k => store.get(k) ?? null,
    setItem: (k, v) => {
      if (full) throw new Error('QuotaExceededError')
      store.set(k, v)
    },
  }
  return store
}

test('an empty slot offers nothing', () => {
  for (const raw of [null, undefined, '']) assert.equal(rescueSlot(raw).state, 'empty')
})

test('a stored save gives the very code the settings screen would give', () => {
  const { state, text, resume } = rescueSlot(stored({ biome: 'Élu du Ciel' }))
  assert.equal(state, 'ok')
  assert.equal(resume.zone, 340)
  assert.equal(text, exportSave({ gold: 12, currentZone: 340, buyMode: 'max', savedAt: 1, biome: 'Élu du Ciel' }))
})

test('a save written after the overflow still gives a code the game accepts', () => {
  const raw = JSON.stringify({ ...JSON.parse(stored()), gold: null, goldTotal: null })
  const { ok, data } = parseImport(rescueSlot(raw).text)
  assert.ok(ok)
  assert.equal(data.currentZone, 340)
  assert.equal(data.gold, Number.MAX_VALUE)
})

test('an entry the game could not import is shown as it is stored', () => {
  for (const raw of ['{"gold": 12', 'abc', '5', '[]', '{}', '{"gold":1,"counts":[]}', '{"version":1,"metaLevels":5,"treeNodes":{}}']) {
    const r = rescueSlot(raw)
    assert.equal(r.state, 'broken', raw)
    assert.equal(r.text, raw)
    assert.ok(!r.text.startsWith(EXPORT_PREFIX))
  }
})

test('buying one by one changes the buy mode and nothing else', () => {
  const raw = stored({ gold: 1e240 })
  assert.deepEqual(JSON.parse(withSingleBuy(raw)), { ...JSON.parse(raw), buyMode: 'x1' })
  assert.equal(withSingleBuy(stored({ buyMode: 'x1' })), null)
  for (const broken of [null, '', 'abc', '5', '[]']) assert.equal(withSingleBuy(broken), null)
})

test('only the chosen slot is rewritten', () => {
  const store = device({ [slotKey(1)]: stored(), [slotKey(3)]: stored() })
  assert.deepEqual(rescueSlots().map(s => [s.slot, s.state, s.canSlow]), [[1, 'ok', true], [2, 'empty', false], [3, 'ok', true]])
  assert.equal(setSingleBuy(3), true)
  assert.equal(store.get(slotKey(1)), stored())
  assert.equal(JSON.parse(store.get(slotKey(3))).buyMode, 'x1')
  assert.equal(setSingleBuy(2), false)
  assert.equal(store.has(slotKey(2)), false)
})

test('a full storage is reported, not thrown', () => {
  device({ [slotKey(1)]: stored() }, { full: true })
  assert.equal(setSingleBuy(1), false)
})
