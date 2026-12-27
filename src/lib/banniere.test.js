import test from 'node:test'
import assert from 'node:assert/strict'
import { oiseauAppris, peutPercher, apresBoss, peutRelacher, etendardActif, oiseauRepris, dureeDeGarde, NOMS_OISEAUX, gerbesDEnvol } from './banniere.js'
import { SERMENTS, SERMENT_IDS } from './serments.js'
import { VISITEURS } from './visiteur.js'

const BOIS = { pelerin: 13, mains: 15, solde: 10 }
const ARGENT = { pelerin: 14, mains: 16, solde: 15 }
const OR = { pelerin: 15, mains: 17, solde: 17 }
const pret = { ready: true }
const enRecharge = { ready: false }

test('chaque Sceau apprend un oiseau qui existe, et jamais la colombe, l oie ou le héron', () => {
  assert.deepEqual(SERMENT_IDS.map(id => SERMENTS[id].oiseau), ['aigle', 'corbeau', 'coq'])
  for (const id of ['colombe', 'oie', 'heron']) {
    assert.ok(VISITEURS[id])
    assert.equal(oiseauAppris(id, OR), false)
    assert.equal(peutPercher(id, { sceaux: OR }), false)
  }
})

test('le Sceau du Pèlerin seul apprend l aigle et lui seul', () => {
  const sceaux = { pelerin: 13 }
  assert.equal(peutPercher('aigle', { sceaux }), true)
  assert.equal(peutPercher('coq', { sceaux }), false)
  assert.equal(peutPercher('corbeau', { sceaux }), false)
})

test('sous la première zone visée il n y a pas de Sceau, donc aucun oiseau appris', () => {
  assert.equal(peutPercher('aigle', { sceaux: { pelerin: 12 } }), false)
  assert.equal(peutPercher('aigle', { sceaux: {} }), false)
})

test('une bannière occupée ne prend pas un deuxième oiseau', () => {
  assert.equal(peutPercher('aigle', { sceaux: OR, garde: 'aigle' }), false)
  assert.equal(peutPercher('coq', { sceaux: OR, garde: 'aigle' }), false)
})

test('pendant un Serment la bannière ne garde rien', () => {
  assert.equal(peutPercher('coq', { sceaux: OR, serment: { id: 'solde', cible: 17 } }), false)
})

test('au boss l oiseau du Sceau en bois s envole, en argent ou en or il reste', () => {
  assert.equal(apresBoss('aigle', BOIS), null)
  assert.equal(apresBoss('aigle', ARGENT), 'aigle')
  assert.equal(apresBoss('coq', OR), 'coq')
  assert.equal(apresBoss('coq', { ...OR, solde: 10 }), null)
  assert.equal(apresBoss(null, OR), null)
})

test('le corbeau reste perché tant que toutes les compétences débloquées sont prêtes', () => {
  assert.equal(peutRelacher('corbeau', [pret, pret]), false)
  assert.equal(peutRelacher('corbeau', [pret, enRecharge]), true)
  assert.equal(peutRelacher('aigle', [pret, pret]), true)
  assert.equal(peutRelacher('coq', [pret]), true)
  assert.equal(peutRelacher(null, [enRecharge]), false)
})

test('l étendard actif est le meilleur Sceau, puis les étoiles, puis l ordre du catalogue', () => {
  assert.equal(etendardActif({ pelerin: 13, solde: 17 }).id, 'solde')
  assert.equal(etendardActif({ pelerin: 15, mains: 18 }).id, 'mains')
  assert.equal(etendardActif(OR).id, 'pelerin')
  assert.equal(etendardActif({}), null)
})

test('occupée, la bannière porte le Sceau qui a appris l oiseau', () => {
  assert.equal(etendardActif(OR, 'coq').id, 'solde')
  assert.equal(etendardActif(OR, 'corbeau').id, 'mains')
})

test('la reprise ne rend que l oiseau que la partie pouvait garder', () => {
  assert.equal(oiseauRepris('aigle', { sceaux: OR }), 'aigle')
  assert.equal(oiseauRepris(undefined, { sceaux: OR }), null)
  assert.equal(oiseauRepris(12, { sceaux: OR }), null)
  assert.equal(oiseauRepris('colombe', { sceaux: OR }), null)
  assert.equal(oiseauRepris('coq', { sceaux: { pelerin: 13 } }), null)
  assert.equal(oiseauRepris('aigle', { sceaux: OR, serment: { id: 'solde', cible: 17 } }), null)
})

test('la bannière dit jusqu à quand elle garde l oiseau, et chaque oiseau appris a un nom', () => {
  assert.equal(dureeDeGarde('aigle', BOIS), 'jusqu\'au prochain boss')
  assert.equal(dureeDeGarde('aigle', ARGENT), 'jusqu\'à la fin de la Croisade')
  assert.equal(dureeDeGarde('coq', OR), 'jusqu\'à la fin de la Croisade')
  assert.deepEqual(SERMENT_IDS.map(id => NOMS_OISEAUX[SERMENTS[id].oiseau]), ['l\'aigle', 'le corbeau', 'le coq'])
})

test('seul un Sceau en or ajoute des gerbes à l envol, une de plus par étoile', () => {
  assert.equal(gerbesDEnvol('aigle', BOIS), 0)
  assert.equal(gerbesDEnvol('aigle', ARGENT), 0)
  assert.equal(gerbesDEnvol('aigle', OR), 1)
  assert.equal(gerbesDEnvol('aigle', { pelerin: 18 }), 4)
  assert.equal(gerbesDEnvol('aigle', { pelerin: 30 }), 4)
})
