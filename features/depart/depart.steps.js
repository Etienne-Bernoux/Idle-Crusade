import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { nextHerald, stallSeconds, croisadeBuys } from '../../src/lib/depart.js'
import { zoneDeDepart, butinSaute, croisadeOuverte } from '../../src/lib/avant-garde.js'
import { ACTIVE_IDS, activeById, activeEffects } from '../../src/lib/actives.js'
import { TREE } from '../../src/lib/tree.js'
import { attendre } from '../_commun/navigateur.js'

const reaction = (cible) => cible ? 'sonne' : 'se tait'
const DESTINATIONS = { 'la Croisade': 'croisade', 'la Légende': 'legende' }
const armee = (degats) => ({ heroDps: 0, troopDps: { paysan: degats }, critChancePct: 0, globalMult: 1 })

const entendre = (seconds, current = null) => nextHerald({ current, seconds, croisadeCount: 1 })

Then('le héraut {string} devant un ennemi à {int} points de vie, face à {int} dégâts toutes les {nombre} seconde', function (attendu, points, degats, cadence) {
  const seconds = stallSeconds({ hpLeft: points, args: armee(degats), fx: null, hasArmy: true, tickMs: cadence * 1000 })
  assert.equal(reaction(entendre(seconds)), attendu)
})

Then('le héraut déjà sorti {string} quand l\'ennemi demande encore {int} secondes', function (attendu, secondes) {
  assert.equal(reaction(entendre(secondes, 'croisade')), attendu)
})

Then('le héraut {string} devant un ennemi à {int} points de vie quand on n\'a pas d\'armée', function (attendu, points) {
  const seconds = stallSeconds({ hpLeft: points, args: armee(100), fx: null, hasArmy: false, tickMs: 800 })
  assert.equal(reaction(entendre(seconds)), attendu)
})

Then('le héraut juge une armée à {int} dégâts sous {string} et sonne devant un ennemi à {int} points de vie', function (degats, nom, points) {
  const id = ACTIVE_IDS.find(a => activeById(a).name === nom)
  const fx = activeEffects({ [id]: { active: true } })
  assert.ok(fx.dmgMult > 1)
  const args = { ...armee(degats), globalMult: fx.dmgMult }
  const seconds = stallSeconds({ hpLeft: points, args, fx, hasArmy: true, tickMs: 800 })
  assert.equal(reaction(entendre(seconds)), 'sonne')
})

Given('un héraut face à une armée calée depuis {int} secondes', function (secondes) {
  this.calee = secondes
})

function annoncer(monde, gain, legendePoints, reserve = 0) {
  monde.heraut = nextHerald({
    seconds: monde.calee,
    croisadeCount: croisadeBuys(reserve, gain).filter(a => a.nouveau).length,
    bankedCount: croisadeBuys(0, reserve).length,
    legendePoints,
  })
}

When('le héraut ne voit aucun achat à portée ni aucun point de Légende en attente', function () {
  annoncer(this, 0, 0)
})

When('le héraut voit un achat à portée et {int} points de Légende en attente', function (points) {
  annoncer(this, 5, points)
})

When('le héraut ne voit aucun achat à portée mais {int} points de Légende en attente', function (points) {
  annoncer(this, 0, points)
})

When('le héraut voit que la Gloire en réserve peut déjà acheter, avec {int} points de Légende en attente', function (points) {
  annoncer(this, 0, points, 100)
})

Then('le héraut reste muet', function () {
  assert.equal(this.heraut, null)
})

Then('le héraut désigne {string}', function (destination) {
  assert.equal(this.heraut, DESTINATIONS[destination])
})

Given('un départ avec le Cierge de Croisade déjà acquis', function () {
  this.acquis = [TREE.find(n => n.name === 'Cierge de Croisade').id]
})

Given('un départ avec l\'Arbre entier déjà acquis', function () {
  this.acquis = TREE.map(n => n.id)
})

const liste = texte => texte.split(',').map(n => n.trim()).filter(Boolean)

Then('au départ, avec {int} Gloire en poche et {int} à gagner, sont mis à portée {string}', function (gloire, gain, attendu) {
  assert.deepEqual(croisadeBuys(gloire, gain, this.acquis).map(a => a.name), liste(attendu))
})

Then('au départ, avec {int} Gloire en poche et {int} à gagner, sont neufs {string}', function (gloire, gain, attendu) {
  assert.deepEqual(croisadeBuys(gloire, gain, this.acquis).filter(a => a.nouveau).map(a => a.name), liste(attendu))
})

Then('l\'Avant-garde part de la zone {int} quand la zone {int} est la plus profonde atteinte', function (depart, profondeur) {
  assert.equal(zoneDeDepart(profondeur), depart)
})

Then('l\'Avant-garde partie de la zone {int} emporte {int} or des zones sautées', function (depart, or) {
  assert.equal(butinSaute(depart), or)
})

Then('parti en Avant-garde de la zone {int}, après {int} zones vaincues au total la Croisade est {string}', function (depart, zones, etat) {
  assert.equal(croisadeOuverte(zones, depart) ? 'ouverte' : 'fermée', etat)
})

Given('le départ d\'une partie calée en zone {int}, où la Croisade rapporte de quoi acheter', function (zone) {
  this.partie = {
    gold: 0,
    counts: { paysan: 1, soldat: 0, chevalier: 0, champion: 0, paladin: 0 },
    currentZone: zone, zonesUnlocked: zone, zonesCleared: zone - 1, deepestEver: zone, legendeDeepest: zone,
    wavesCleared: 400,
  }
})

Then('le héraut du départ désigne le bouton {string} avec {string}', async function (bouton, message) {
  const heraut = this.page.locator('.header-btn', { hasText: bouton }).getByRole('img', { name: message })
  await attendre(this, () => heraut.isVisible(), 'le héraut n\'est pas sorti')
})

When('les choix de départ sont dépliés', async function () {
  await this.page.locator('.section-biomes summary').click()
})

Then('le départ se fait à {string} avec au moins {nombre} or', async function (zone, or) {
  const arrive = async () => (await this.page.textContent('.zone-name')).trim() === zone
  await attendre(this, arrive, `on n'est pas parti de « ${zone} »`)
  const sauvee = await this.page.evaluate(() => JSON.parse(localStorage.getItem('croisade.save')))
  assert.ok(sauvee.gold >= or, `seulement ${sauvee.gold} or`)
})

Then('le départ n\'offre plus d\'Avant-garde', async function () {
  const disparue = async () => (await this.page.getByText('D\'où repartir ?').count()) === 0
  await attendre(this, disparue, 'l\'Avant-garde est encore proposée')
})

Then('le héraut du départ crie {string}', async function (cri) {
  const bulle = this.page.locator('.herald-bulle')
  await attendre(this, async () => (await bulle.count()) === 1 && (await bulle.innerText()) === cri, 'le héraut ne crie pas')
})
