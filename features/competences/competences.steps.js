import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { ACTIVES, activeTimings, activeEffects, emptyActiveState, isActiveUnlocked } from '../../src/lib/actives.js'
import { reliqueEffect, warCryDurationMult, RELIQUES } from '../../src/lib/reliques.js'
import { TREE, treeEffects } from '../../src/lib/tree.js'
import { attendre } from '../_commun/navigateur.js'

const competence = (nom) => {
  const trouvee = ACTIVES.find(a => a.name === nom)
  assert.ok(trouvee, `« ${nom} » est inconnue du jeu`)
  return trouvee
}
const noeud = (nom) => {
  const trouve = TREE.find(n => n.name === nom)
  assert.ok(trouve, `« ${nom} » est inconnu de l'Arbre`)
  return trouve.id
}
const bouton = (monde, nom) => monde.page.locator('.active-btn', { hasText: nom })
const degats = async (monde) => Number((await monde.page.locator('.dps-value').textContent()).replace(/\D/g, ''))
const agit = (monde, nom) => bouton(monde, nom).evaluate(b => b.classList.contains('active'))

Then('la compétence {string} annonce {string}', function (nom, annonce) {
  assert.equal(competence(nom).desc, annonce)
})

Then('la compétence {string} dure {nombre} secondes et se recharge en {nombre} secondes', function (nom, duree, recharge) {
  const temps = activeTimings(competence(nom).id, {
    cooldownMult: this.arbre?.cooldownMult,
    warCryDurationMult: this.allongement,
  })
  assert.deepEqual([temps.durationMs / 1000, temps.cooldownMs / 1000], [duree, recharge])
})

Given('la compétence offerte par {string} est acquise', function (nom) {
  this.arbre = treeEffects([noeud(nom)])
})

Given('la compétence à recharger profite de {string}', function (nom) {
  this.arbre = treeEffects([noeud(nom)])
})

const proposee = (monde, nom, zone) => isActiveUnlocked(competence(nom).id, zone, monde.arbre?.activesUnlocked)

Then('la compétence {string} est proposée quand la zone {int} est la plus loin ouverte', function (nom, zone) {
  assert.ok(proposee(this, nom, zone))
})

Then('la compétence {string} n\'est pas proposée quand la zone {int} est la plus loin ouverte', function (nom, zone) {
  assert.ok(!proposee(this, nom, zone))
})

When('la compétence {string} est en cours', function (nom) {
  this.enCours = { ...(this.enCours ?? emptyActiveState()), [competence(nom).id]: { active: true, ready: false } }
})

Then('les compétences en cours donnent dégâts ×{int}, or ×{int}, {int} points de critique et une armure comptée',
  function (dmgMult, goldMult, critBonus) {
    assert.deepEqual(activeEffects(this.enCours), { dmgMult, goldMult, critBonus, ignoreArmor: false })
  })

Then('les compétences en cours donnent dégâts ×{int}, or ×{int}, {int} points de critique et une armure ignorée',
  function (dmgMult, goldMult, critBonus) {
    assert.deepEqual(activeEffects(this.enCours), { dmgMult, goldMult, critBonus, ignoreArmor: true })
  })

Given('la compétence {string} est soutenue par un {string} commun', function (nom, relique) {
  assert.equal(competence(nom).id, 'warcry')
  const defId = Object.keys(RELIQUES).find(id => RELIQUES[id].name === relique)
  this.allongement = warCryDurationMult([reliqueEffect(defId, 'commun', 0)])
})

Given('la compétence sera lancée par une armée de {int} paysans', function (paysans) {
  this.partie = { counts: { paysan: paysans } }
})

Given('la compétence est mise à l\'épreuve après cinq zones vaincues', function () {
  this.partie = { currentZone: 6, zonesUnlocked: 6, zonesCleared: 5, wavesCleared: 70, deepestEver: 5 }
})

When('la compétence {string} est lancée', async function (nom) {
  this.degatsAvant = await degats(this)
  await bouton(this, nom).click()
})

Then('la compétence {string} agit et double les dégâts de l\'armée', async function (nom) {
  await attendre(this, async () => Math.abs(await degats(this) - 2 * this.degatsAvant) <= 2,
    `les dégâts ne doublent pas depuis ${this.degatsAvant}`)
  assert.ok(await agit(this, nom), 'le bouton ne montre pas la compétence en cours')
})

Then('la compétence {string} retombe et attend sa recharge', async function (nom) {
  await attendre(this, async () => !(await agit(this, nom)), 'la compétence agit toujours')
  await attendre(this, async () => Math.abs(await degats(this) - this.degatsAvant) <= 2, 'les dégâts ne reviennent pas')
  assert.ok(await bouton(this, nom).isDisabled(), 'le bouton devrait attendre la recharge')
})

Then('la compétence {string} est de nouveau prête', async function (nom) {
  await attendre(this, async () => (await this.page.locator('.modal').count()) === 0 && bouton(this, nom).isEnabled(),
    'le bouton reste grisé')
})

Given('la compétence se joue sur un téléphone', async function () {
  await this.page.setViewportSize({ width: 375, height: 740 })
})

Then('la compétence {string} écrit {string} et {string} sous son icône', async function (nom, effet, duree) {
  const ecrits = await bouton(this, nom).locator('.brief span').allInnerTexts()
  assert.deepEqual(ecrits.map(t => t.replace(/\s/g, ' ')), [effet, duree])
})

Then('la compétence {string} compte son temps d\'effet en secondes', async function (nom) {
  const compte = bouton(this, nom).locator('.recharge.actif')
  await attendre(this, async () => (await compte.count()) === 1 && /^\d+ s$/.test(await compte.innerText())
    && bouton(this, nom).locator('.actif-barre').isVisible(), 'le temps d\'effet ne se compte pas')
})

Then('la compétence {string} compte sa recharge en secondes', async function (nom) {
  const compte = bouton(this, nom).locator('.recharge:not(.actif)')
  await attendre(this, async () => (await compte.count()) === 1 && /^\d+ s$/.test(await compte.innerText()),
    'la recharge ne se compte pas')
})
