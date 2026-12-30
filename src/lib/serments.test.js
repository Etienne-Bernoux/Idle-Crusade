import test from 'node:test'
import assert from 'node:assert/strict'
import {
  SERMENTS, SERMENT_IDS, ETOILES_MAX, sermentEffects, metaSousSerment, noeudsManquants, sermentsOuverts, sermentsEnVue,
  sanitizeSceaux, recordSous, niveauSceau, etoilesSceau, prochaineCible, jurer, resolveSerment, sermentTenu,
  cibleVisee, noterZone, sceauDe, sceauxGagnes, sceauAmeliore,
} from './serments.js'
import { TREE, treeEffects } from './tree.js'
import { TROOPS } from './content.js'
import { VOEU_IDS } from './voeux.js'

const TOUS = TREE.map(n => n.id)
const JURES = TOUS.filter(id => id !== 'grand-coffre')
const meta = treeEffects(TOUS, { guerre: 3 })

test('chaque Serment se présente et vise trois zones de plus en plus profondes', () => {
  assert.equal(SERMENT_IDS.length, 3)
  for (const id of SERMENT_IDS) {
    const { name, regle, rappel, oiseau, cibles } = SERMENTS[id]
    assert.ok(name && regle && rappel && oiseau, `${id} incomplet`)
    assert.equal(cibles.length, 3)
    assert.deepEqual([...cibles].sort((a, b) => a - b), cibles)
    assert.equal(new Set(cibles).size, 3)
  }
})

test('un Serment n est pas un Vœu et n interdit aucune troupe', () => {
  for (const id of SERMENT_IDS) {
    assert.ok(!VOEU_IDS.includes(id))
    assert.deepEqual(metaSousSerment(id, meta).troopsUnlocked, meta.troopsUnlocked)
  }
  assert.ok(Object.values(TROOPS).filter(t => t.requiresMeta).every(t => meta.troopsUnlocked.includes(t.requiresMeta)))
})

test('sans Serment, la partie est exactement la même', () => {
  assert.equal(metaSousSerment(null, meta), meta)
  assert.equal(metaSousSerment('inconnu', meta), meta)
  assert.deepEqual(sermentEffects(null), { sansArbre: false, sansReliques: false, costMult: 1 })
})

test('le Pèlerin éteint les bonus de l Arbre et garde ce qu il a ouvert', () => {
  const nu = treeEffects([], {})
  const sous = metaSousSerment('pelerin', meta)
  const gardes = ['championUnlocked', 'troopsUnlocked', 'activesUnlocked', 'autoRecruit', 'invCapBonus']
  for (const cle of Object.keys(meta)) {
    assert.deepEqual(sous[cle], gardes.includes(cle) ? meta[cle] : nu[cle], cle)
  }
})

test('les Mains nues ne touchent pas à l Arbre, la Solde ne touche qu au prix des recrues', () => {
  assert.deepEqual(metaSousSerment('mains', meta), meta)
  assert.equal(sermentEffects('mains').sansReliques, true)
  assert.deepEqual(metaSousSerment('solde', meta), { ...meta, costMult: meta.costMult * 1_000_000 })
})

test('les Serments attendent le dernier nœud de l Arbre', () => {
  assert.equal(sermentsOuverts(TOUS), true)
  assert.equal(sermentsOuverts(JURES.slice(0, -1)), false)
  assert.equal(noeudsManquants(JURES.slice(0, -1)), 1)
  assert.equal(sermentsOuverts([]), false)
})

test('le Grand Coffre ne compte pas pour jurer', () => {
  assert.equal(JURES.length, 61)
  assert.equal(sermentsOuverts(JURES), true)
  assert.equal(noeudsManquants([]), 61)
  assert.equal(noeudsManquants(['grand-coffre']), 61)
})

test('ils s annoncent à la moitié de l Arbre, ou dès qu un Sceau est là', () => {
  const moitie = Math.ceil(JURES.length / 2)
  assert.equal(sermentsEnVue(JURES.slice(0, moitie), {}), true)
  assert.equal(sermentsEnVue(JURES.slice(0, moitie - 1), {}), false)
  assert.equal(sermentsEnVue([], { pelerin: 13 }), true)
  assert.equal(sermentsEnVue([], { pelerin: 12 }), false)
})

test('le Sceau monte d un niveau à chaque zone visée atteinte, puis gagne des étoiles', () => {
  for (const id of SERMENT_IDS) {
    SERMENTS[id].cibles.forEach((cible, i) => {
      assert.equal(niveauSceau(id, cible - 1), i)
      assert.equal(niveauSceau(id, cible), i + 1)
    })
    const derniere = SERMENTS[id].cibles.at(-1)
    assert.equal(etoilesSceau(id, derniere), 0)
    assert.equal(etoilesSceau(id, derniere + 1), 1)
    assert.equal(etoilesSceau(id, derniere + 40), ETOILES_MAX)
  }
})

test('la prochaine zone visée suit le record, puis demande de le battre', () => {
  assert.equal(prochaineCible('pelerin', 0), 13)
  assert.equal(prochaineCible('pelerin', 12), 13)
  assert.equal(prochaineCible('pelerin', 13), 14)
  assert.equal(prochaineCible('pelerin', 15), 16)
  assert.equal(prochaineCible('pelerin', 21), 22)
})

test('jurer fige la zone visée du moment', () => {
  assert.deepEqual(jurer('mains', { mains: 15 }), { id: 'mains', cible: 16 })
  assert.deepEqual(jurer('mains', {}), { id: 'mains', cible: 15 })
  assert.equal(jurer(null, {}), null)
})

test('une sauvegarde abîmée ne casse ni le Serment ni les Sceaux', () => {
  assert.equal(resolveSerment(undefined, {}), null)
  assert.equal(resolveSerment({ id: 'inconnu', cible: 3 }, {}), null)
  assert.deepEqual(resolveSerment({ id: 'solde', cible: 'x' }, { solde: 10 }), { id: 'solde', cible: 15 })
  assert.deepEqual(resolveSerment({ id: 'solde', cible: 17 }, {}), { id: 'solde', cible: 17 })
  for (const raw of [undefined, null, 'x', [], 7]) assert.deepEqual(sanitizeSceaux(raw), {})
  assert.deepEqual(sanitizeSceaux({ pelerin: 14, mains: -2, solde: 1.5, autre: 9 }), { pelerin: 14 })
})

test('le record ne bouge que sous Serment et ne redescend jamais', () => {
  const sceaux = { pelerin: 14 }
  assert.equal(noterZone(sceaux, null, 30), sceaux)
  assert.equal(noterZone(sceaux, { id: 'pelerin', cible: 15 }, 14), sceaux)
  assert.deepEqual(noterZone(sceaux, { id: 'pelerin', cible: 15 }, 15), { pelerin: 15 })
  assert.deepEqual(noterZone(sceaux, { id: 'solde', cible: 10 }, 3), { pelerin: 14, solde: 3 })
  assert.equal(recordSous(sceaux, 'mains'), 0)
})

test('un Serment est tenu à la zone jurée, puis vise plus loin', () => {
  const serment = jurer('pelerin', {})
  assert.equal(sermentTenu(serment, 12), false)
  assert.equal(cibleVisee(serment, { pelerin: 12 }, 12), 13)
  assert.equal(sermentTenu(serment, 13), true)
  assert.equal(cibleVisee(serment, { pelerin: 13 }, 13), 14)
})

test('revenir à son ancien record ne tient pas un nouveau Serment', () => {
  assert.equal(sermentTenu(jurer('pelerin', { pelerin: 13 }), 13), false)
})

test('seuls les Sceaux gagnés sont plantés, et chaque progrès se fête', () => {
  assert.deepEqual(sceauxGagnes({ pelerin: 12, solde: 10 }), [{ id: 'solde', record: 10, niveau: 1, etoiles: 0 }])
  assert.equal(sceauAmeliore({}, { pelerin: 12 }, 'pelerin'), null)
  assert.equal(sceauAmeliore({ pelerin: 12 }, { pelerin: 13 }, 'pelerin').niveau, 1)
  assert.equal(sceauAmeliore({ solde: 10 }, { solde: 11 }, 'solde'), null)
  assert.equal(sceauAmeliore({ pelerin: 15 }, { pelerin: 16 }, 'pelerin').etoiles, 1)
  assert.deepEqual(sceauDe({}, 'mains'), { id: 'mains', record: 0, niveau: 0, etoiles: 0 })
})

test('the Serment du Pèlerin lists everything the sleeping Arbre still gives', () => {
  for (const kept of ['troupes', 'compétences', 'recrutement automatique', 'places de reliques']) {
    assert.ok(SERMENTS.pelerin.regle.includes(kept), kept)
  }
})
