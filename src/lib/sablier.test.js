import test from 'node:test'
import assert from 'node:assert/strict'
import { verreNeuf, ecouler, retourner } from './sablier.js'
import { reglesDe } from './regles.js'

function retournements(taille, fin) {
  let verre = verreNeuf(taille)
  const tailles = []
  for (let tick = 1; tick <= fin; tick++) {
    verre = ecouler(verre)
    if (verre.reste > 0) continue
    tailles.push(verre.taille)
    verre = retourner(verre)
  }
  return tailles
}

test('an emptied glass comes back twice as long', () => {
  const { sable } = reglesDe(16)
  assert.deepEqual(retournements(sable.ticks, 105), [15, 30, 60])
  assert.deepEqual(retournements(sable.ticksBoss, 225), [75, 150])
})

test('a player who is too weak always gets through in the end', () => {
  for (const besoin of [1, 16, 1000, 1e6]) {
    let verre = verreNeuf(15)
    let flips = 0
    while (verre.taille < besoin) {
      verre = retourner(verre)
      flips += 1
    }
    assert.ok(flips <= Math.ceil(Math.log2(besoin)), String(flips))
  }
})

test('pouring does not change the size of the glass', () => {
  assert.deepEqual(ecouler(verreNeuf(15)), { taille: 15, reste: 14 })
})
