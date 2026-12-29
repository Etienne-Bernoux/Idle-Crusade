import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { VOIES, voiesPour, voieEffects, resolveVoie, voieById, gloireMarche } from '../../src/lib/route.js'
import { zoneAt } from '../../src/lib/content.js'
import { gloireGain } from '../../src/lib/prestige.js'
import { reglesDe, colOuvert } from '../../src/lib/regles.js'
import { attendre, apresRechargement } from '../_commun/navigateur.js'

const BOSS = { 1: ['Roi Gobelin', 10], 3: ['Comte Vampire', 14] }

const voie = (nom) => {
  const trouvee = Object.values(VOIES).find(v => v.nom === nom)
  assert.ok(trouvee, `« ${nom} » est inconnue du jeu`)
  return trouvee.id
}

Then('le carrefour de la zone {int} propose {string}, {string} et {string}', function (zone, premiere, deuxieme, troisieme) {
  assert.deepEqual(voiesPour(zone).map(id => voieById(id).nom), [premiere, deuxieme, troisieme])
})

Then('le carrefour à règle de la zone {int} propose {string}, {string} et {string}', function (zone, premiere, deuxieme, troisieme) {
  assert.deepEqual(voiesPour(zone, { etroit: true }).map(id => voieById(id).nom), [premiere, deuxieme, troisieme])
})

Then('la voie {string} laisse à la zone {int} {string} places et {string} de sable', function (nom, zone, places, sable) {
  const regle = reglesDe(zone, null, voieEffects(voie(nom)))
  const temps = regle.sable ? [regle.sable.ticks, regle.sable.ticksBoss].map(t => `${t * 0.8} s`).join(' et ') : 'aucun'
  assert.deepEqual([regle.limite ? String(regle.limite) : 'aucune', temps], [places, sable])
})

Then('la voie {string} est présentée par {string}', function (nom, annonce) {
  assert.equal(voieById(voie(nom)).desc, annonce)
})

Then('la voie {string} multiplie l\'or par {nombre}, les points de vie par {nombre} et la Gloire par {nombre}',
  function (nom, or, vie, gloire) {
    const { goldMult, hpMult, gloireMult } = voieEffects(voie(nom))
    assert.deepEqual([goldMult, hpMult, gloireMult], [or, vie, gloire])
  })

Then('le carrefour qui ouvre la zone {int} répond {string} au col étroit', function (zone, reponse) {
  assert.equal(colOuvert(zone) ? 'oui' : 'non', reponse)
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

const passe = (monde) => monde.page.locator('.zone-transition').waitFor({ state: 'detached', timeout: 20000 })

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

Given('le carrefour arrive après le boss de la zone {int}, cinq zones déjà vaincues et une armée écrasante', function (zone) {
  const [enemyName, wave] = BOSS[zone]
  this.partie = {
    currentZone: zone, zonesUnlocked: 6, zonesCleared: 5, wavesCleared: 100, deepestEver: 5,
    wave, enemyName, enemyHp: 1, counts: { paysan: 100000 },
  }
})

When('la voie est laissée derrière pendant que l\'onglet dort {int} minute', async function (minutes) {
  await this.page.clock.install()
  await apresRechargement(this, () => this.page.reload())
  await this.page.clock.pauseAt(Date.now() + 500)
  await this.page.clock.fastForward(minutes * 60000)
})

Then('la voie forcée paie {int} zone au prorata à la Croisade', async function (forcees) {
  if ((await this.page.locator('.crusade-gain-value').count()) === 0) {
    await this.page.locator('.header-btn', { hasText: 'Croisade' }).click()
  }
  await this.page.waitForSelector('.crusade-marche')
  const vu = await this.page.evaluate(() => {
    const nombre = (texte) => Number(texte.replace(/\D/g, ''))
    const [, vagues, zones] = document.querySelector('.crusade-detail').textContent.match(/Pour (.+?) vagues vaincues sur (\d+) zone/)
    const [, payees, battues] = document.querySelector('.crusade-marche').textContent.match(/(\d+) zones? franchies? sur (\d+)/)
    const save = JSON.parse(localStorage.getItem('croisade.save'))
    return { gain: nombre(document.querySelector('.crusade-gain-value').textContent), vagues: nombre(vagues), zones: nombre(zones), payees: Number(payees), battues: Number(battues), save }
  })
  assert.deepEqual([vu.payees, vu.save.zonesForcees], [forcees, forcees])
  assert.equal(vu.battues, vu.save.zonesBattues)
  assert.equal(vu.gain, Math.floor(gloireGain(vu.vagues, vu.save.zonesCleared) * gloireMarche(forcees, vu.battues)))
})

Given('la voie forcée a franchi {int} des {int} zones de cette Croisade', function (zonesForcees, zonesBattues) {
  this.partie = {
    currentZone: zonesBattues + 1, zonesUnlocked: zonesBattues + 1, zonesCleared: zonesBattues,
    wavesCleared: 100, deepestEver: zonesBattues, zonesBattues, zonesForcees,
  }
})

Then('la voie forcée laisse la Croisade promettre {int} Gloire, annoncée par {string}', async function (gloire, annonce) {
  const gain = await this.page.locator('.crusade-gain-value').textContent()
  assert.equal(Number(gain.replace(/\D/g, '')), gloire)
  const lignes = await this.page.locator('.crusade-marche').allTextContents()
  assert.deepEqual(lignes.map((l) => l.trim()), annonce ? [`Marche forcée : ${annonce}.`] : [])
})

Then('la voie forcée est oubliée avec la Croisade', async function () {
  const oubliee = () => this.page.evaluate(() => ((s) => s.zonesForcees === 0 && s.zonesBattues === 0)(JSON.parse(localStorage.getItem('croisade.save'))))
  await attendre(this, oubliee, 'la marche forcée est encore retenue')
})

Then('le carrefour montre le temps qui reste', async function () {
  await attendre(this, () => this.page.locator('.carrefour-temps').isVisible(), 'aucune barre de temps')
})

Then('le carrefour reste ouvert au moins {int} secondes', async function (secondes) {
  await this.page.waitForTimeout(secondes * 1000)
  assert.ok(await this.page.locator('.carrefour').isVisible(), 'le carrefour s\'est déjà refermé')
})

Then('le carrefour finit par annoncer {string}', async function (texte) {
  await this.page.locator('.visiteur-pop', { hasText: texte }).waitFor({ timeout: 8000 })
})
