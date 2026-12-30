import test from 'node:test'
import assert from 'node:assert/strict'
import { runUntilZoneCleared, campagne, mesurerFamilles } from './simulate.mjs'
import { FAMILLE_IDS } from '../src/lib/familles.js'

const GRAINES = Array.from({ length: 20 }, (_, i) => i + 1)
const partie = (seed, options = {}) => runUntilZoneCleared([], 6, true, {}, 'croisade',
  { seed, visiteurs: 'tous', faille: true, ...options })
const profonde = (seed, options = {}) => runUntilZoneCleared([], 11, true, {}, 'croisade', { seed, visiteurs: 'tous', faille: true, ...options })
const resume = ({ ticks, gloire, state }) => ({ ticks, gloire, visites: state.visites, equipped: state.equipped })

test('sans famille imposée, ou avec une famille que le simulateur ne modélise pas, rien ne bouge', () => {
  for (const seed of GRAINES) {
    const temoin = resume(partie(seed))
    assert.deepEqual(resume(partie(seed, { famille: 'sans' })), temoin, `graine ${seed}`)
    assert.deepEqual(resume(partie(seed, { famille: 'meute' })), temoin, `graine ${seed}`)
    assert.deepEqual(resume(partie(seed, { famille: 'oiseleurs', famillePieces: 2 })), temoin, `graine ${seed}`)
  }
})

test('quatre pièces d Oiseleurs : les mêmes visiteurs dans le même ordre, plus rapprochés', () => {
  for (const seed of GRAINES) {
    const temoin = profonde(seed).state.visites
    const imposee = profonde(seed, { famille: 'oiseleurs' }).state.visites
    const commun = Math.min(temoin.length, imposee.length)
    assert.deepEqual(imposee.slice(0, commun).map(v => v[1]), temoin.slice(0, commun).map(v => v[1]), `graine ${seed}`)
    assert.equal(imposee[0][0], temoin[0][0], `graine ${seed}`)
    assert.ok(commun > 1 && imposee[1][0] - imposee[0][0] < temoin[1][0] - temoin[0][0], `graine ${seed}`)
  }
})

test('les Pourfendeurs n agissent que sur la faille, et seulement à quatre pièces', () => {
  const durees = options => GRAINES.map(seed => profonde(seed, options).ticks)
  for (const seed of GRAINES) {
    assert.deepEqual(resume(partie(seed, { famille: 'pourfendeurs', famillePieces: 2 })), resume(partie(seed)), `graine ${seed}`)
    assert.deepEqual(resume(partie(seed, { faille: false, famille: 'pourfendeurs' })), resume(partie(seed, { faille: false })), `graine ${seed}`)
  }
  assert.notDeepEqual(durees({ famille: 'pourfendeurs' }), durees({}))
})

test('les Tambours ne changent rien sans joueur au rythme, et remplissent plus vite l anneau de celui qui le tient', () => {
  const cadence = famille => GRAINES.map(seed => profonde(seed, { joueur: 'occasionnel', famille }).state.degatsClic)
  for (const seed of GRAINES) assert.deepEqual(resume(partie(seed, { famille: 'tambours' })), resume(partie(seed)), `graine ${seed}`)
  assert.notDeepEqual(cadence('tambours'), cadence('sans'))
})

test('un Serment sans reliques endort la famille imposée', () => {
  const sous = famille => resume(partie(1, { serment: 'mains', famille }))
  assert.deepEqual(sous('toutes'), sous('sans'))
})

test('la famille peut n arriver qu à partir d une Croisade donnée', () => {
  const durees = options => campagne({ cycles: 3, seeds: 2, visiteurs: 'tous', ...options })
    .map(parties => parties.map(p => p.run.ticks))
  const temoin = durees({})
  const tardive = durees({ famille: 'toutes', famillesDes: 3 })
  assert.deepEqual(tardive.slice(0, 2), temoin.slice(0, 2))
  assert.notDeepEqual(tardive[2], temoin[2])
})

test('la mesure des familles donne, par Croisade, la part des joueurs à chaque palier', () => {
  const mesure = mesurerFamilles({ cycles: 3, seeds: 2 })
  assert.equal(mesure.length, 3)
  for (const ligne of mesure) {
    for (const palier of [2, 4]) {
      assert.ok(ligne.courant[palier] >= 0 && ligne.chercheur[palier] <= 1)
      assert.ok(ligne.chercheur[palier] >= ligne.courant[palier])
      assert.deepEqual(Object.keys(ligne.familles[palier]), FAMILLE_IDS)
    }
  }
})
