import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  FAMILLES, FAMILLE_IDS, EFFETS_NEUTRES, famillesDe, famillesPortees, effetsDeFamille, paliersChanges,
  changementsSiPortee, piecesDe, marquesDe, texteChangement, annonceFamille,
} from './familles.js'
import { RELIQUES, RELIQUE_SLOTS } from './reliques.js'

const porter = (...defIds) => Object.fromEntries(defIds.map(defId => [RELIQUES[defId].slot, { defId, rarity: 'commun' }]))
const etat = (equipped, slots, serment) => Object.fromEntries(famillesPortees(equipped, slots, serment).map(f => [f.id, f]))
const meute = ['dague_traitre', 'cotte_maille', 'banniere_loup', 'oeil_faucon']

const toutesLesTenues = () => RELIQUE_SLOTS.reduce((tenues, slot) => tenues.flatMap(tenue => [tenue,
  ...Object.keys(RELIQUES).filter(id => RELIQUES[id].slot === slot).map(defId => ({ ...tenue, [slot]: { defId, rarity: 'commun' } })),
]), [{}])

test('every family piece is a real relic of its slot, one list per slot', () => {
  for (const id of FAMILLE_IDS) {
    assert.deepEqual(Object.keys(FAMILLES[id].pieces), RELIQUE_SLOTS)
    for (const slot of RELIQUE_SLOTS) {
      assert.ok(FAMILLES[id].pieces[slot].length)
      for (const defId of FAMILLES[id].pieces[slot]) assert.equal(RELIQUES[defId].slot, slot, `${id} ${defId}`)
    }
  }
})

test('every outfit wakes two families at most, and every family can be completed', () => {
  const tenues = toutesLesTenues()
  assert.equal(tenues.length, 600)
  const completes = new Set()
  for (const tenue of tenues) {
    const eveillees = famillesPortees(tenue).filter(f => f.palier)
    assert.ok(eveillees.length <= 2)
    eveillees.filter(f => f.palier === 4).forEach(f => completes.add(f.id))
  }
  assert.deepEqual([...completes].sort(), [...FAMILLE_IDS].sort())
})

test('the tiers are two and four pieces', () => {
  const attendus = [0, 2, 2, 4]
  meute.forEach((_, i) => {
    const portee = etat(porter(...meute.slice(0, i + 1))).meute
    assert.deepEqual([portee.pieces, portee.palier], [i + 1, attendus[i]])
  })
  assert.deepEqual([etat({}).meute.pieces, etat({}).meute.palier], [0, 0])
})

test('rarity does not count', () => {
  const equipped = { banniere: { defId: 'oriflamme', rarity: 'commun' }, arme: { defId: 'lame_rouillee', rarity: 'mythique' } }
  assert.equal(etat(equipped).oiseleurs.palier, 2)
})

test('one relic may belong to two families, and a slot may accept two relics', () => {
  const portees = etat(porter('heaume_terni', 'oriflamme', 'lanterne_veilleur'))
  assert.equal(portees.oiseleurs.palier, 2)
  assert.equal(portees.pourfendeurs.palier, 2)
  assert.deepEqual(famillesDe('oriflamme'), ['oiseleurs', 'pourfendeurs'])
  for (const arme of ['epee_pourfendeuse', 'hache_brisee']) assert.equal(etat(porter(arme, 'oriflamme')).pourfendeurs.pieces, 2)
})

test('an oath puts every family to sleep but keeps the count', () => {
  const portee = etat(porter(...meute), RELIQUE_SLOTS, 'mains_nues').meute
  assert.deepEqual([portee.pieces, portee.palier, portee.dort], [4, 0, true])
})

test('a closed slot does not count', () => {
  const portee = etat(porter(...meute), ['arme']).meute
  assert.deepEqual([portee.pieces, portee.palier], [1, 0])
})

test('the effects are neutral by default and tier four keeps tier two', () => {
  assert.deepEqual(effetsDeFamille(), EFFETS_NEUTRES)
  assert.deepEqual(effetsDeFamille(famillesPortees({})), EFFETS_NEUTRES)
  assert.deepEqual(effetsDeFamille([{ id: 'meute', palier: 2 }]), { ...EFFETS_NEUTRES, dorees: 2 })
  assert.deepEqual(effetsDeFamille([{ id: 'meute', palier: 4 }]), { ...EFFETS_NEUTRES, dorees: 3, cibleMult: 1.25 })
  assert.deepEqual(effetsDeFamille([{ id: 'oiseleurs', palier: 4 }]), { ...EFFETS_NEUTRES, passageMult: 1.5, attenteMult: 0.8 })
  assert.deepEqual(effetsDeFamille([{ id: 'tambours', palier: 4 }]), { ...EFFETS_NEUTRES, silence: 4, remplissage: 2 })
  assert.deepEqual(effetsDeFamille([{ id: 'pourfendeurs', palier: 4 }]), { ...EFFETS_NEUTRES, sursis: 2, failleTicks: 2 })
})

test('a change of tier is told apart from a change of count', () => {
  const deux = famillesPortees(porter('cotte_maille', 'banniere_loup'))
  assert.deepEqual(paliersChanges(famillesPortees(porter('cotte_maille')), deux), [{ id: 'meute', de: 0, vers: 2 }])
  assert.deepEqual(paliersChanges(deux, famillesPortees(porter('cotte_maille', 'banniere_loup', 'dague_traitre'))), [])
})

test('swapping a relic says which families it wakes or puts to sleep', () => {
  const equipped = porter('cotte_maille', 'banniere_loup')
  assert.deepEqual(changementsSiPortee(equipped, RELIQUE_SLOTS, null, 'oriflamme'), [{ id: 'meute', de: 2, vers: 0 }])
  assert.deepEqual(changementsSiPortee(equipped, RELIQUE_SLOTS, 'mains_nues', 'oriflamme'), [])
  assert.deepEqual(changementsSiPortee(equipped, ['arme'], null, 'oriflamme'), [])
})

test('a tier change reads as a sentence', () => {
  assert.equal(texteChangement({ id: 'meute', de: 0, vers: 2 }), '🌙 réveille la Meute')
  assert.equal(texteChangement({ id: 'meute', de: 2, vers: 4 }), '🌙 complète la Meute')
  assert.equal(texteChangement({ id: 'meute', de: 4, vers: 2 }), '🌙 affaiblit la Meute')
  assert.equal(texteChangement({ id: 'oiseleurs', de: 2, vers: 0 }), '🪺 endort les Oiseleurs')
})

test('only a rising tier is announced', () => {
  assert.equal(annonceFamille({ id: 'meute', de: 0, vers: 2 }), '🌙 La Meute s’éveille !')
  assert.equal(annonceFamille({ id: 'meute', de: 2, vers: 4 }), '🌙 La Meute est complète !')
  assert.equal(annonceFamille({ id: 'meute', de: 2, vers: 0 }), null)
})

test('each piece of a family is worn, in the bag, missing or locked', () => {
  const lignes = piecesDe('pourfendeurs', porter('heaume_tueur_rois'), ['arme', 'armure', 'banniere'], [{ defId: 'hache_brisee' }])
  assert.deepEqual(lignes.map(l => [l.slot, l.defIds.join('|'), l.etat]), [
    ['arme', 'hache_brisee', 'sac'],
    ['armure', 'heaume_tueur_rois', 'portee'],
    ['banniere', 'oriflamme', 'manque'],
    ['amulette', 'lanterne_veilleur', 'fermee'],
  ])
  assert.deepEqual(piecesDe('pourfendeurs', {}, RELIQUE_SLOTS, [])[0].defIds, ['epee_pourfendeuse', 'hache_brisee'])
})

test('a relic carries the marks of its families in their current state', () => {
  const portees = famillesPortees(porter('oriflamme', 'heaume_terni'))
  assert.deepEqual(marquesDe('oriflamme', portees).map(m => [m.id, m.palier]), [['oiseleurs', 2], ['pourfendeurs', 0]])
})
