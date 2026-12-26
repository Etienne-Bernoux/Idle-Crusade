import test from 'node:test'
import assert from 'node:assert/strict'
import { armeeDeDepart, rallier, annonceDeRalliement } from './ralliement.js'
import { TREE, treeEffects } from './tree.js'
import { metaSousSerment } from './serments.js'
import { MILESTONES } from './upgrades.js'

const armee = (paysan = 0, soldat = 0, chevalier = 0, champion = 0, paladin = 0) => ({ paysan, soldat, chevalier, champion, paladin })
const rameau = TREE.map(n => n.id).filter(id => id.startsWith('croisade-heritage'))
const complet = treeEffects(rameau)
const sansClef = treeEffects(rameau.filter(id => !id.endsWith('apex')))
const annonces = (zone, meta) => rallier(armee(20), zone, meta).arrivees.map(a => annonceDeRalliement(a).text)

test('sans Héritage, personne au départ et personne en route', () => {
  const nu = treeEffects([])
  assert.deepEqual(armeeDeDepart(11, nu), armee())
  assert.deepEqual(rallier(armee(8), 2, nu), { counts: armee(8), arrivees: [] })
})

test('l Héritage complet ne donne que dix paysans en zone 1', () => {
  assert.deepEqual(armeeDeDepart(1, complet), armee(10))
})

test('soldats puis chevaliers arrivent avec la zone qui les débloque, et elle seule', () => {
  assert.deepEqual(rallier(armee(20), 2, sansClef).counts, armee(20, 20))
  assert.deepEqual(rallier(armee(20, 30), 3, sansClef).counts, armee(20, 30))
  assert.deepEqual(rallier(armee(20, 30), 4, sansClef).counts, armee(20, 30, 20))
  assert.deepEqual(rallier(armee(20, 30, 25), 5, sansClef).counts, armee(20, 30, 25))
})

test('un corps rallié laisse le premier palier à gagner', () => {
  assert.ok(sansClef.rallySoldat < MILESTONES[0])
  assert.ok(sansClef.rallyChevalier < MILESTONES[0])
})

test('avec la clef, chaque zone ouverte amène trente paysans', () => {
  assert.deepEqual(rallier(armee(20), 2, complet).counts, armee(50, 20))
  assert.deepEqual(rallier(armee(50, 35, 0, 1), 3, complet).counts, armee(80, 35, 0, 1))
})

test('partir en Avant-garde donne d emblée les corps des zones sautées, sans les paysans libérés', () => {
  assert.deepEqual(armeeDeDepart(6, complet), armee(10, 20, 20))
})

test('sous le Serment du Pèlerin, l Héritage dort', () => {
  const pelerin = metaSousSerment('pelerin', complet)
  assert.deepEqual(armeeDeDepart(1, pelerin), armee())
  assert.deepEqual(rallier(armee(20), 2, pelerin).counts, armee(20))
})

test('rallier ne modifie pas l armée reçue et complète une vieille sauvegarde', () => {
  const avant = { paysan: 400 }
  assert.deepEqual(rallier(avant, 2, complet).counts, armee(430, 20))
  assert.deepEqual(avant, { paysan: 400 })
})

test('l écran annonce qui arrive', () => {
  assert.deepEqual(annonces(2, complet), ['20 soldats te rejoignent !', '30 paysans libérés te rejoignent !'])
  assert.deepEqual(annonces(4, sansClef), ['20 chevaliers te rejoignent !'])
  assert.deepEqual(annonces(3, sansClef), [])
})
