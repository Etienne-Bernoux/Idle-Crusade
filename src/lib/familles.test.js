import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  FAMILLES, FAMILLE_IDS, EFFETS_NEUTRES, familleDe, famillesPortees, effetsDeFamille, paliersChanges,
  changementsSiPortee, piecesDe, marquesDe, texteChangement, annonceFamille,
} from './familles.js'
import { RELIQUES, RELIQUE_SLOTS } from './reliques.js'

const porter = (...defIds) => Object.fromEntries(defIds.map(defId => [RELIQUES[defId].slot, { defId, rarity: 'commun' }]))
const etat = (equipped, slots, serment) => Object.fromEntries(famillesPortees(equipped, slots, serment).map(f => [f.id, f]))
const meute = ['arc_lunaire', 'peau_loup', 'banniere_loup', 'amulette_os']

const toutesLesTenues = () => RELIQUE_SLOTS.reduce((tenues, slot) => tenues.flatMap(tenue => [tenue,
  ...Object.keys(RELIQUES).filter(id => RELIQUES[id].slot === slot).map(defId => ({ ...tenue, [slot]: { defId, rarity: 'commun' } })),
]), [{}])

test('every family piece is a real relic of its slot, one per slot, in one family only', () => {
  const pieces = FAMILLE_IDS.flatMap(id => RELIQUE_SLOTS.map(slot => {
    const defId = FAMILLES[id].pieces[slot]
    assert.equal(RELIQUES[defId].slot, slot, `${id} ${defId}`)
    assert.equal(familleDe(defId), id)
    return defId
  }))
  assert.equal(new Set(pieces).size, 16)
  const libres = Object.keys(RELIQUES).filter(id => !familleDe(id))
  assert.equal(libres.length, 8)
  for (const slot of RELIQUE_SLOTS) assert.equal(libres.filter(id => RELIQUES[id].slot === slot).length, 2)
})

test('every outfit wakes two families at most, and every live family can be completed', () => {
  const tenues = toutesLesTenues()
  assert.equal(tenues.length, 2401)
  const completes = new Set()
  for (const tenue of tenues) {
    const eveillees = famillesPortees(tenue).filter(f => f.palier)
    assert.ok(eveillees.length <= 2)
    eveillees.filter(f => f.palier === 4).forEach(f => completes.add(f.id))
  }
  assert.deepEqual([...completes].sort(), ['meute', 'oiseleurs', 'pourfendeurs', 'tambours'])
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
  const equipped = { banniere: { defId: 'etendard_aile', rarity: 'commun' }, arme: { defId: 'dague_traitre', rarity: 'mythique' } }
  assert.equal(etat(equipped).oiseleurs.palier, 2)
})

test('two free relics per slot stay outside the families', () => {
  const libres = Object.keys(RELIQUES).filter(id => !familleDe(id))
  assert.deepEqual(famillesPortees(porter(...libres)).map(f => f.pieces), [0, 0, 0, 0])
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
  assert.deepEqual(effetsDeFamille([{ id: 'tambours', palier: 2 }]), { ...EFFETS_NEUTRES, silence: 4 })
  assert.deepEqual(effetsDeFamille([{ id: 'tambours', palier: 4 }]), { ...EFFETS_NEUTRES, silence: 4, remplissage: 2 })
  assert.deepEqual(effetsDeFamille([{ id: 'pourfendeurs', palier: 2 }]), { ...EFFETS_NEUTRES, sursis: 2 })
  assert.deepEqual(effetsDeFamille([{ id: 'pourfendeurs', palier: 4 }]), { ...EFFETS_NEUTRES, sursis: 2, failleTicks: 2 })
})

test('a change of tier is told apart from a change of count', () => {
  const deux = famillesPortees(porter('peau_loup', 'banniere_loup'))
  assert.deepEqual(paliersChanges(famillesPortees(porter('peau_loup')), deux), [{ id: 'meute', de: 0, vers: 2 }])
  assert.deepEqual(paliersChanges(deux, famillesPortees(porter('peau_loup', 'banniere_loup', 'arc_lunaire'))), [])
})

test('swapping a relic says which families it wakes or puts to sleep', () => {
  const equipped = porter('peau_loup', 'banniere_loup')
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
  const lignes = piecesDe('pourfendeurs', porter('heaume_tueur_rois'), ['arme', 'armure', 'banniere'], [{ defId: 'epee_pourfendeuse' }])
  assert.deepEqual(lignes.map(l => [l.slot, l.defId, l.etat]), [
    ['arme', 'epee_pourfendeuse', 'sac'],
    ['armure', 'heaume_tueur_rois', 'portee'],
    ['banniere', 'etendard_foudre', 'manque'],
    ['amulette', 'pierre_foudre', 'fermee'],
  ])
})

test('a relic carries the mark of its family in its current state', () => {
  const portees = famillesPortees(porter('etendard_aile', 'cape_plumes'))
  assert.deepEqual(marquesDe('etendard_aile', portees).map(m => [m.id, m.palier]), [['oiseleurs', 2]])
  assert.deepEqual(marquesDe('oriflamme', portees), [])
})
