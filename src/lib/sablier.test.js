import test from 'node:test'
import assert from 'node:assert/strict'
import { verreNeuf, ecouler, retourner, sableCoule, sableGarde, reprendre, verreArme, reserveDuSable } from './sablier.js'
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
    while (verre.taille < besoin && flips <= 64) {
      verre = retourner(verre)
      flips += 1
    }
    assert.ok(flips <= Math.ceil(Math.log2(besoin)), String(flips))
  }
})

const COMBAT = { pv: 1, anime: true, cache: false, tir: false, transition: false, fenetre: false }

test('the sand runs on a watched fight', () => {
  assert.equal(sableCoule(COMBAT), true)
})

test('the sand waits during a catch-up, a hidden tab, the archery range, a transition and behind a window, the Crusade screen included', () => {
  for (const arret of [{ anime: false }, { cache: true }, { tir: true }, { transition: true }, { fenetre: true }]) {
    assert.equal(sableCoule({ ...COMBAT, ...arret }), false, Object.keys(arret)[0])
  }
})

test('the blow that kills on the last grain wins: the glass does not flip', () => {
  assert.equal(sableCoule({ ...COMBAT, pv: 0 }), false)
  assert.equal(sableCoule({ ...COMBAT, pv: -40 }), false)
})

test('pouring does not change the size of the glass', () => {
  assert.deepEqual(ecouler(verreNeuf(15)), { taille: 15, reste: 14 })
})

test('the open wound gives back half of the strength lost', () => {
  const plaie = new Set(['plaie'])
  assert.equal(reprendre(400, 1000, plaie), 700)
  assert.equal(reprendre(100, 1000, plaie), 550)
  assert.equal(reprendre(400, 1000, new Set()), 1000)
})

test('half of the sand left goes to the next glass, thirty ticks at most', () => {
  const reste = ticks => ({ taille: 75, reste: ticks })
  assert.equal(15 + sableGarde(reste(10)), 20)
  assert.equal(15 + sableGarde(reste(70)), 45)
  assert.equal(sableGarde(reste(1)), 0)
  assert.equal(sableGarde(reste(0)), 0)
  assert.equal(sableGarde(reste(-1)), 0)
  assert.equal(sableGarde(null), 0)
})

test('the kept sand is handed to one glass only', () => {
  const amulette = new Set(['reserve'])
  const first = verreArme(15, 6, amulette)
  assert.deepEqual([first.verre.taille, first.recu, first.reserve], [21, 6, 0])
  assert.equal(verreArme(15, first.reserve, amulette).verre.taille, 15)
  assert.deepEqual(verreArme(15, 6, new Set()), { verre: { taille: 15, reste: 15 }, recu: 0, reserve: 0 })
})

test('sand is kept only from a glass that was flowing', () => {
  const amulette = new Set(['reserve'])
  assert.equal(reserveDuSable({ taille: 75, reste: 10 }, true, amulette), 5)
  assert.equal(reserveDuSable({ taille: 75, reste: 10 }, false, amulette), 0)
  assert.equal(reserveDuSable({ taille: 75, reste: 10 }, true, new Set()), 0)
  assert.equal(reserveDuSable(null, true, amulette), 0)
})

test('twenty quick kills do not grow the glass for ever', () => {
  let verre = verreNeuf(15)
  for (let kill = 0; kill < 20; kill++) verre = verreNeuf(15 + sableGarde(ecouler(verre)))
  assert.ok(verre.taille < 30, `${verre.taille}`)
})

test('frozen sand does not flow', () => {
  const combat = { pv: 10, anime: true, cache: false, tir: false, transition: false, fenetre: false }
  assert.equal(sableCoule(combat), true)
  assert.equal(sableCoule({ ...combat, gele: false }), true)
  assert.equal(sableCoule({ ...combat, gele: true }), false)
})
