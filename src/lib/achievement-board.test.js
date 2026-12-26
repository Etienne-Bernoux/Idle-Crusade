import { test } from 'node:test'
import assert from 'node:assert/strict'
import { achievementBoard } from './achievement-board.js'
import { ACHIEVEMENTS } from './achievements.js'

test('chaque famille montre son prochain palier et sa progression', () => {
  const board = achievementBoard({ counts: { paysan: 30 } }, ['troupe-paysan-10', 'troupe-paysan-50'])
  const paysans = board.open.find(f => f.id === 'troupe-paysan')
  assert.equal(paysans.title, 'Paysans')
  assert.equal(paysans.done.length, 2)
  assert.equal(paysans.total, 8)
  assert.equal(paysans.next.name, 'Paysan ×50')
  assert.deepEqual([paysans.current, paysans.target], [30, 50])
})

test('une famille finie quitte la liste des familles en cours', () => {
  const tous = ACHIEVEMENTS.filter(a => a.family === 'forge').map(a => a.id)
  const board = achievementBoard({}, tous)
  assert.deepEqual(board.complete.map(f => f.id), ['forge'])
  assert.equal(board.open.some(f => f.id === 'forge'), false)
})

test('chaque succès du catalogue est rangé une fois, sous un titre en français', () => {
  const board = achievementBoard({}, [])
  const ranges = board.open.reduce((n, f) => n + f.total, 0) + board.uniques.length
  assert.equal(ranges, ACHIEVEMENTS.length)
  assert.equal(board.open.filter(f => f.title === f.id).length, 0)
})

test('le bonus total dit ce qu il multiplie', () => {
  assert.deepEqual(achievementBoard({}, []).bonus, [])
  assert.deepEqual(achievementBoard({}, ['troupe-paysan-10']).bonus,
    [{ stat: 'dmgMult', label: 'Dégâts des troupes et de la Frappe', value: 1.002 }])
})
