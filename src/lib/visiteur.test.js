import { test } from 'node:test'
import assert from 'node:assert/strict'
import { VISITEUR_DELAI_MIN_MS, VISITEUR_DELAI_MAX_MS, OIE_SECONDES, OIE_PLANCHER_VICTIMES,
  delaiTicks, choisirVisiteur, revenuParSeconde, butinOie, actifsPrets, visiteurForce } from './visiteur.js'

test('le délai reste entre les deux bornes', () => {
  assert.equal(delaiTicks(0, 800), VISITEUR_DELAI_MIN_MS / 800)
  assert.equal(delaiTicks(1, 800), VISITEUR_DELAI_MAX_MS / 800)
  assert.equal(delaiTicks(0.5, 800), 450)
})

test('le tirage suit les poids 60 / 30 / 10', () => {
  assert.equal(choisirVisiteur(0), 'oie')
  assert.equal(choisirVisiteur(0.599), 'oie')
  assert.equal(choisirVisiteur(0.6), 'corbeau')
  assert.equal(choisirVisiteur(0.899), 'corbeau')
  assert.equal(choisirVisiteur(0.9), 'heron')
  assert.equal(choisirVisiteur(0.999), 'heron')
})

test('un visiteur exclu ne sort jamais', () => {
  for (const alea of [0, 0.5, 0.95, 0.999]) {
    assert.notEqual(choisirVisiteur(alea, ['heron']), 'heron')
    assert.equal(choisirVisiteur(alea, ['corbeau', 'heron']), 'oie')
  }
})

test('le revenu compte des coups entiers par cible', () => {
  assert.equal(revenuParSeconde([{ or: 8, pv: 100, coup: 100 }], 800), 10)
  assert.equal(revenuParSeconde([{ or: 8, pv: 101, coup: 100 }], 800), 5)
  assert.equal(revenuParSeconde([{ or: 8, pv: 10, coup: 1000 }], 800), 10)
  assert.equal(revenuParSeconde([{ or: 8, pv: 100, coup: 100 }, { or: 16, pv: 300, coup: 100 }], 800), 7.5)
})

test('sans armée le revenu est nul', () => {
  assert.equal(revenuParSeconde([{ or: 8, pv: 100, coup: 0 }], 800), 0)
  assert.equal(revenuParSeconde([], 800), 0)
})

test('l\'oie paie deux minutes de revenu', () => {
  assert.equal(butinOie(10, 7), 10 * OIE_SECONDES)
})

test('l\'oie paie un plancher quand le revenu est nul ou illisible', () => {
  for (const revenu of [0, NaN, Infinity]) assert.equal(butinOie(revenu, 7), 7 * OIE_PLANCHER_VICTIMES)
  assert.equal(butinOie(0, 0), OIE_PLANCHER_VICTIMES)
})

test('le corbeau rend les actifs prêts sans couper ceux en cours', () => {
  const etat = { warcry: { active: true, ready: false }, rage: { active: false, ready: false } }
  assert.deepEqual(actifsPrets(etat), { warcry: { active: true, ready: true }, rage: { active: false, ready: true } })
  assert.equal(etat.rage.ready, false)
})

test('the forced visitor hook is inert in production without the test parameter', () => {
  assert.equal(visiteurForce('oie', true, ''), null)
  assert.equal(visiteurForce('oie', true, '?verif=0'), null)
  assert.equal(visiteurForce('oie', true, '?verif=1'), 'oie')
  assert.equal(visiteurForce('oie', false, ''), 'oie')
  assert.equal(visiteurForce('toString', false, ''), null)
  assert.equal(visiteurForce(undefined, false, ''), null)
})
