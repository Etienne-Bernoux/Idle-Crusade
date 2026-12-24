import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import {
  UPGRADE_KINDS, milestoneMult, nextMilestone, upgradePrice, levelOf,
  buyTroopUpgrade, troopDmgMult, roleUpgradeMult,
} from '../../src/lib/upgrades.js'
import { frappeDamage, frappePrice, buyFrappe } from '../../src/lib/frappe.js'
import { roleValue } from '../../src/lib/roles.js'
import { TROOPS } from '../../src/lib/content.js'
import { formatMult } from '../../src/lib/format.js'
import { attendre } from '../_commun/navigateur.js'

const ligne = (nom) => UPGRADE_KINDS.find(k => k.name === nom)
const espaces = (texte) => texte.replace(/\s+/g, ' ').trim()
const bloc = (monde, troupe) => monde.page.locator('.barracks-troop', { hasText: TROOPS[troupe].name })
const bouton = (monde, troupe, nom) => bloc(monde, troupe).locator('.barracks-buy', { hasText: nom })
const niveauActuel = (monde) => levelOf(monde.ameliorations, monde.amelioration.troupe, monde.amelioration.ligne.id)

Then('les améliorations gratuites multiplient la force de {int} {troupe} par {int}', function (effectif, troupe, force) {
  assert.equal(milestoneMult(effectif), force)
})

Then('l\'amélioration gratuite suivante de {int} {troupe} arrive à {int}', function (effectif, troupe, palier) {
  assert.equal(nextMilestone(effectif), palier)
})

Then('les améliorations gratuites de {int} {troupe} sont toutes acquises', function (effectif, troupe) {
  assert.equal(nextMilestone(effectif), null)
})

Then('l\'amélioration {string} du {troupe} débute à {nombre} or et monte jusqu\'au niveau {int}', function (nom, troupe, prix, maximum) {
  const { id, maxLevel } = ligne(nom)
  assert.deepEqual([upgradePrice(id, 0, TROOPS[troupe].baseCost), maxLevel], [prix, maximum])
})

Given('l\'amélioration {string} du {troupe} au niveau {int}', function (nom, troupe, niveau) {
  this.amelioration = { troupe, ligne: ligne(nom) }
  this.ameliorations = { [troupe]: { [ligne(nom).id]: niveau } }
})

Then('l\'amélioration suivante coûte {nombre} or', function (prix) {
  const { troupe, ligne: { id } } = this.amelioration
  assert.equal(upgradePrice(id, niveauActuel(this), TROOPS[troupe].baseCost), prix)
})

Then('l\'amélioration porte la force affichée de la troupe à {string}', function (force) {
  const { troupe } = this.amelioration
  assert.equal(`×${formatMult(troopDmgMult(this.ameliorations, troupe, 0))}`, force)
})

Then('les améliorations au maximum d\'une troupe de {int} {troupe} affichent {string}', function (effectif, troupe, force) {
  const maximum = { [troupe]: Object.fromEntries(UPGRADE_KINDS.map(k => [k.id, k.maxLevel])) }
  assert.equal(`×${formatMult(troopDmgMult(maximum, troupe, effectif))}`, force)
})

When('l\'amélioration est achetée', function () {
  const { troupe, ligne: { id } } = this.amelioration
  const achat = buyTroopUpgrade(this.ameliorations, troupe, id, this.or, TROOPS[troupe].baseCost)
  if (!achat) return
  this.or = achat.gold
  this.ameliorations = achat.troopUpgrades
})

Then('l\'amélioration est au niveau {int}', function (niveau) {
  assert.equal(niveauActuel(this), niveau)
})

Then('l\'amélioration donne au rôle de {int} recrues un apport de {nombre}', function (effectif, apport) {
  const { troupe } = this.amelioration
  assert.equal(roleValue(troupe, effectif, roleUpgradeMult(this.ameliorations, troupe)), apport)
})

Given('la Frappe au niveau {int}', function (niveau) {
  this.frappe = niveau
})

When('la Frappe est aiguisée', function () {
  const achat = buyFrappe(this.frappe, this.or)
  if (!achat) return
  this.frappe = achat.level
  this.or = achat.gold
})

Then('la Frappe inflige {nombre} dégâts par clic', function (degats) {
  assert.equal(Math.round(frappeDamage(this.frappe)), degats)
})

Then('la Frappe suivante coûte {nombre} or', function (prix) {
  assert.equal(frappePrice(this.frappe), prix)
})

Then('la Frappe n\'a plus de prix', function () {
  assert.equal(frappePrice(this.frappe), null)
})

Then('la Frappe au niveau {int} inflige {nombre} dégâts quand l\'armée frappe deux fois plus fort', function (niveau, degats) {
  assert.equal(Math.round(frappeDamage(niveau, 2)), degats)
})

Given('l\'amélioration à l\'écran part de {nombre} or et d\'aucune recrue', function (or) {
  this.partie = { gold: or, counts: { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 } }
})

When('l\'amélioration {string} du {troupe} est cliquée', async function (nom, troupe) {
  await bouton(this, troupe, nom).click()
})

Then('l\'amélioration {string} du {troupe} affiche {string}', async function (nom, troupe, niveau) {
  const lire = async () => espaces(await bouton(this, troupe, nom).textContent())
  await attendre(this, async () => (await lire()).includes(niveau), `« ${nom} » n'affiche pas ${niveau}`)
})

Then('l\'amélioration du {troupe} porte sa force à {string}', async function (troupe, force) {
  const lire = async () => espaces(await bloc(this, troupe).locator('.barracks-mult').textContent())
  await attendre(this, async () => (await lire()) === force, `la force affichée n'est pas ${force}`)
})

When('la Frappe est aiguisée {int} fois à l\'écran', async function (fois) {
  for (let i = 0; i < fois; i++) await this.page.getByRole('button', { name: 'Aiguiser' }).click()
})
