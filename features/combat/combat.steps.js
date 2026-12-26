import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { computeHit, averageHit, critOverflow, rollCrit, ENEMY_TYPES } from '../../src/lib/combat.js'
import { wearStage } from '../../src/lib/wear.js'
import { figureCount, bannerCount, armyRanks } from '../../src/lib/army.js'
import { TROOP_ORDER } from '../../src/lib/content.js'
import { attendre } from '../_commun/navigateur.js'

const BATTEMENT = 800
const jamaisCritique = () => 0.999
const toujoursCritique = () => 0

const type = (nom) => {
  const id = Object.keys(ENEMY_TYPES).find(cle => ENEMY_TYPES[cle].name === nom)
  assert.ok(id, `« ${nom} » n'est pas un type d'ennemi`)
  return id
}
const degats = (args) => computeHit({ rng: jamaisCritique, ...args }).damage
const vie = async (monde) => Number((await monde.page.textContent('.hp-label > span:last-child > span')).replace(/\s/g, ''))

Then('un coup de {int} des {troupe} porte {int} contre {string}', function (brut, troupe, attendu, nom) {
  assert.equal(degats({ troopDps: { [troupe]: brut }, enemyType: type(nom) }), attendu)
})

Then('au combat, {int} dégâts de {troupe} et {int} de {troupe} font {int} contre {string}',
  function (un, premiere, deux, seconde, attendu, nom) {
    assert.equal(degats({ troopDps: { [premiere]: un, [seconde]: deux }, enemyType: type(nom) }), attendu)
  })

Then('un coup de {int} contre {int} % d\'armure porte {int}', function (brut, armure, attendu) {
  assert.equal(degats({ heroDps: brut, armorPct: armure }), attendu)
})

Then('un coup de {int} contre {int} % d\'armure, percée de {int} points, porte {int}', function (brut, armure, perce, attendu) {
  assert.equal(degats({ heroDps: brut, armorPct: armure, armorPen: perce }), attendu)
})

Then('un coup de {int} qui ignore l\'armure de {int} % porte {int}', function (brut, armure, attendu) {
  assert.equal(degats({ heroDps: brut, armorPct: armure, ignoreArmor: true }), attendu)
})

Then('sans bonus, {int} coups sur {int} sont critiques', function (attendus, total) {
  const critiques = Array.from({ length: total }, (_, i) => rollCrit(() => i / total)).filter(Boolean)
  assert.equal(critiques.length, attendus)
})

Then('un coup critique de {int} contre {int} % d\'armure porte {int}', function (brut, armure, attendu) {
  const coup = computeHit({ heroDps: brut, armorPct: armure, rng: toujoursCritique })
  assert.deepEqual(coup, { damage: attendu, crit: true })
})

Then('avec {int} points de critique, le critique tombe à {int} % et multiplie par {nombre}', function (points, chance, puissance) {
  const critique = critOverflow(points)
  assert.deepEqual([critique.chance, critique.mult], [chance, puissance])
})

Then('avec {int} points de critique et des critiques à ×{int}, le critique multiplie par {nombre}', function (points, base, puissance) {
  assert.equal(critOverflow(points, base).mult, puissance)
})

Then('un coup critique de {int} réduit à un dixième de sa puissance porte {int}', function (brut, attendu) {
  assert.equal(computeHit({ heroDps: brut, critMultFactor: 0.1, rng: toujoursCritique }).damage, attendu)
})

Then('au combat, une armée de {int} dégâts sans armure ni affinité est annoncée à {int}', function (brut, annoncee) {
  assert.equal(Math.round(averageHit({ heroDps: brut })), annoncee)
})

Then('un ennemi à {int} points de vie sur {int} en est au stade d\'usure {int}', function (reste, max, stade) {
  assert.equal(wearStage(reste / max), stade)
})

Then('au combat, {int} {troupe} alignent {int} figurines', function (recrues, troupe, figurines) {
  assert.equal(figureCount(recrues), figurines)
})

Then('au combat, {int} {troupe} lèvent {int} bannières', function (recrues, troupe, bannieres) {
  assert.equal(bannerCount(recrues), bannieres)
})

Then('au combat, avec {int} {troupe} et {int} {troupe}, seuls les paysans puis les chevaliers montent au front',
  function (un, premiere, deux, seconde) {
    const rangs = armyRanks({ [premiere]: un, [seconde]: deux }, TROOP_ORDER)
    assert.deepEqual(rangs.map(r => r.id), ['paysan', 'chevalier'])
  })

Given('au combat, la zone {int} avec les Chevaliers débloqués', function (zone) {
  this.partie = { currentZone: zone, zonesUnlocked: 4, counts: { paysan: 5, chevalier: 1 } }
})

Given('au combat, un {string} à {int} points de vie face à {int} paysans', function (nom, reste, paysans) {
  this.partie = { wave: 3, mobIdx: 2, enemyName: nom, enemyHp: reste, gold: 0, counts: { paysan: paysans } }
})

Given('au combat, la zone {int} avec {int} champions', function (zone, champions) {
  this.partie = { currentZone: zone, zonesUnlocked: zone, gold: 0, counts: { champion: champions } }
})

Then('au combat, les dégâts et l\'or qui s\'envolent séparent les milliers', async function () {
  const vus = new Set()
  const envolees = [/−\d{1,3}\s\d{3}(?!\d)/, /\+\d{1,3}\s\d{3} or/]
  await attendre(this, async () => {
    for (const texte of await this.page.locator('.pop').allTextContents()) vus.add(texte.trim())
    return envolees.every(forme => [...vus].some(texte => forme.test(texte)))
  }, 'les dégâts ou l\'or ne séparent pas les milliers')
})

Given('au combat, le temps est suspendu', async function () {
  await this.page.clock.install()
  await this.page.clock.pauseAt(Date.now() + 60000)
  await this.page.reload()
  await this.page.waitForSelector('.game')
  await this.page.clock.runFor(BATTEMENT / 2)
})

When('au combat, {int} battements passent', async function (nombre) {
  await this.page.clock.runFor(nombre * BATTEMENT)
})

When('je clique sur l\'ennemi', async function () {
  this.vieAvant = await vie(this)
  await this.page.locator('.enemy-sprite').click({ force: true })
})

Then('l\'ennemi a encore {int} points de vie', async function (attendue) {
  assert.equal(await vie(this), attendue)
})

Then('l\'ennemi a perdu {int} points de vie, ou {int} sur un critique', async function (normal, critique) {
  await attendre(this, async () => [normal, critique].includes(this.vieAvant - await vie(this)),
    'le clic n\'a pas retiré les dégâts attendus')
})

Then('l\'ennemi a moins de {int} points de vie', async function (seuil) {
  await attendre(this, async () => await vie(this) < seuil, 'les points de vie ne baissent pas')
})

Then('l\'ennemi suivant, {string}, se présente', async function (nom) {
  const lu = async () => (await this.page.textContent('.enemy-name')).trim() === nom
  await attendre(this, lu, `« ${nom} » n'est pas arrivé`)
})

Then('au combat, la Caserne marque les {string} de {string}', async function (troupe, marque) {
  const carte = this.page.locator('.unit', { hasText: troupe }).locator('.unit-affinity')
  await attendre(this, async () => (await carte.textContent()).includes(marque), `« ${marque} » manque aux ${troupe}`)
})
