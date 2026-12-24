import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { VOIES, voiesPour, voieEffects, resolveVoie, voieById } from '../../src/lib/route.js'
import { zoneAt } from '../../src/lib/content.js'
import { attendre } from '../_commun/navigateur.js'

const BOSS = { 1: ['Roi Gobelin', 10], 3: ['Comte Vampire', 14] }

const voie = (nom) => {
  const trouvee = Object.values(VOIES).find(v => v.nom === nom)
  assert.ok(trouvee, `« ${nom} » est inconnue du jeu`)
  return trouvee.id
}

Then('le carrefour de la zone {int} propose {string}, {string} et {string}', function (zone, premiere, deuxieme, troisieme) {
  assert.deepEqual(voiesPour(zone).map(id => voieById(id).nom), [premiere, deuxieme, troisieme])
})

Then('la voie {string} est présentée par {string}', function (nom, annonce) {
  assert.equal(voieById(voie(nom)).desc, annonce)
})

Then('la voie {string} multiplie l\'or par {nombre}, les points de vie par {nombre} et la Gloire par {nombre}',
  function (nom, or, vie, gloire) {
    const { goldMult, hpMult, gloireMult } = voieEffects(voie(nom))
    assert.deepEqual([goldMult, hpMult, gloireMult], [or, vie, gloire])
  })

Then('la voie {string} ajoute {int} points d\'armure au boss et {int} relique au butin', function (nom, armure, reliques) {
  const { bossArmorPts, relicDrops } = voieEffects(voie(nom))
  assert.deepEqual([bossArmorPts, relicDrops], [armure, reliques])
})

const vaguesDe = (zone, nom) => zoneAt(zone, 'croisade', voieEffects(voie(nom)).waveMult).waves

Then('la voie {string} ramène la zone {int} à {int} vagues', function (nom, zone, vagues) {
  assert.equal(vaguesDe(zone, nom), vagues)
})

Then('la voie {string} laisse à la zone {int} {int} vagues', function (nom, zone, vagues) {
  assert.equal(vaguesDe(zone, nom), vagues)
})

Then('la voie retrouvée pour un choix disparu est {string}', function (nom) {
  assert.equal(voieById(resolveVoie('voie-disparue')).nom, nom)
})

Given('le carrefour arrive après le boss de la zone {int}', function (zone) {
  const [enemyName, wave] = BOSS[zone]
  this.partie = { currentZone: zone, zonesUnlocked: zone, wave, enemyName, enemyHp: 1, counts: { paysan: 1 } }
})

Then('le carrefour demande {string}', async function (question) {
  const lu = async () => (await this.page.locator('.carrefour-titre', { hasText: question }).count()) === 1
  await attendre(this, lu, `le carrefour ne demande pas « ${question} »`)
})

When('la voie {string} est prise au carrefour', async function (nom) {
  await this.page.locator('.carrefour-voie', { hasText: nom }).click()
})

const passe = (monde) => attendre(monde, async () => (await monde.page.locator('.zone-transition').count()) === 0,
  'la zone suivante ne s\'ouvre pas')

Then('le carrefour est passé et l\'adversaire a {int} points de vie, en vague {int} sur {int}', async function (pv, vague, total) {
  await passe(this)
  const lu = async () => (await this.page.textContent('.hp-label')).trim().endsWith(`/ ${pv}`) &&
    (await this.page.textContent('.zone-progress')).includes(`Vague ${vague} / ${total}`)
  await attendre(this, lu, `l'écran ne montre pas ${pv} points de vie en vague ${vague} / ${total}`)
})

Then('le carrefour est passé et la zone suivante compte {int} vagues', async function (total) {
  await passe(this)
  const lu = async () => (await this.page.textContent('.zone-progress')).includes(`/ ${total} `)
  await attendre(this, lu, `la zone ne compte pas ${total} vagues`)
})
