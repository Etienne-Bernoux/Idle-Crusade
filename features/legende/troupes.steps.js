import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { TROOP_LEGENDS, buyTroopLegend, jacquerieTramples, chargedWaves, lancesRain, geantCrushes, jugementRises, trainingCap } from '../../src/lib/legende-troupes.js'
import { zoneAt, TROOP_ORDER, TROOPS } from '../../src/lib/content.js'
import { RANK_LEVELS, LEGEND_LEVEL, trainTroopMax } from '../../src/lib/upgrades.js'
import { attendre, apresRechargement, ouvrirOnglet } from '../_commun/navigateur.js'

const legende = (nom) => TROOP_LEGENDS.find(l => l.name === nom)
const ligne = (monde, nom) => monde.page.locator(`.troupe[data-legende="${legende(nom).id}"]`)

const QUATRIEME = Object.fromEntries(TROOP_ORDER.map(id => [id, LEGEND_LEVEL]))
const SOUS_LA_QUATRIEME = Object.fromEntries(TROOP_ORDER.map(id => [id, LEGEND_LEVEL - 1]))

const partie = (legendTroops) => ({
  currentZone: 14, zonesUnlocked: 14, zonesCleared: 13, deepestEver: 14, legendeDeepest: 14, legendeCount: 1,
  counts: { paysan: 1, soldat: 1, chevalier: 1, champion: 1, paladin: 1 }, legendTroops, troopUpgrades: QUATRIEME,
})

Then('la Légende avec {int} points débloque {string} et en garde {int}', function (points, nom, reste) {
  const { id } = legende(nom)
  assert.deepEqual(buyTroopLegend([], id, points), { owned: [id], points: reste })
})

Then('la Légende avec {int} points refuse de débloquer {string}', function (points, nom) {
  assert.equal(buyTroopLegend([], legende(nom).id, points), null)
})

Then('la Légende laisse le {string} s\'arrêter à {int} tant que {string} n\'est pas débloquée, puis monter à {int}', function (troupe, avant, nom, apres) {
  const atteint = owned => trainTroopMax({}, troupe, Infinity, TROOPS[troupe].baseCost, trainingCap(troupe, owned)).troopUpgrades[troupe]
  assert.equal(atteint([]), avant)
  assert.equal(atteint([legende(nom).id]), apres)
})

Then('la Légende lance la Jacquerie à la vague {int} sur {int} : {string}', function (wave, waves, reponse) {
  const part = jacquerieTramples({ owned: ['jacquerie'], fighting: { paysan: 1 }, trained: QUATRIEME, wave, waves })
  assert.equal(part ? 'oui' : 'non', reponse)
})

Then('la Légende lance la Grande Charge à la vague {int} sur {int} et abat {int} vagues', function (wave, waves, abattues) {
  assert.equal(chargedWaves({ owned: ['charge'], fighting: { chevalier: 1 }, trained: QUATRIEME, wave, waves }), abattues)
})

Given('une Légende prête avec la troupe {string} déjà débloquée', function (nom) {
  this.partie = partie([legende(nom).id])
})

Given('une Légende armée de {string}, à la vague {int} de la zone {int}', function (nom, wave, zone) {
  this.partie = { ...partie([legende(nom).id]), wave, currentZone: zone }
})

When('la Légende me fait débloquer {string}', async function (nom) {
  await ouvrirOnglet(this, 'Troupes')
  await ligne(this, nom).locator('button').click()
  await this.page.locator('.modal.deblocage .modal-btn.primary').click()
  const fermee = async () => (await this.page.locator('.modal.deblocage').count()) === 0
  await attendre(this, fermee, 'la confirmation est restée ouverte')
})

Then('la Légende montre {string} comme {string}', async function (nom, etat) {
  await ouvrirOnglet(this, 'Troupes')
  const atteint = async () => (await ligne(this, nom).locator('button').textContent()).includes(etat)
  await attendre(this, atteint, `« ${nom} » n'est pas « ${etat} »`)
})

Then('la Légende refuse le bouton de {string}', async function (nom) {
  await ouvrirOnglet(this, 'Troupes')
  assert.ok(await ligne(this, nom).locator('button').isDisabled())
})

Given('la Légende a entraîné le {string} jusqu\'au dernier rang', function (troupe) {
  this.partie = { ...this.partie, troopUpgrades: { [troupe]: RANK_LEVELS.at(-1) } }
})

Then('la Légende laisse au {string} son apparence ordinaire', async function (troupe) {
  await this.page.waitForTimeout(1000)
  const images = await this.page.evaluate(() => [...document.querySelectorAll('img')]
    .filter(img => !img.closest('.modal')).map(img => img.src))
  assert.ok(images.some(src => src.includes(troupe)), `le ${troupe} n'est pas à l'écran`)
  assert.ok(!images.some(src => src.includes(`${troupe}_legende`)), `le ${troupe} porte déjà son costume`)
})

Then('la Légende habille le {string} de son nouveau costume', async function (troupe) {
  const habille = async () => this.page.evaluate(cle => [...document.querySelectorAll('img')]
    .some(img => !img.closest('.modal') && img.src.includes(cle)), `${troupe}_legende`)
  await attendre(this, habille, `le ${troupe} garde son ancien costume`)
})

Then('la Légende joue la scène {string} et mène à la vague {int}', async function (scene, vague) {
  const jouee = async () => (await this.page.locator(`.scene.${scene}`).count()) > 0
  await attendre(this, jouee, `la scène « ${scene} » n'a pas paru`)
  const arrive = async () => (await this.page.getByText(`Vague ${vague} /`).count()) > 0
  await attendre(this, arrive, `on n'est pas à la vague ${vague}`)
})

const faceAuBoss = (nom, zone, pct) => {
  const { waves, boss } = zoneAt(zone)
  return { ...partie([legende(nom).id]), currentZone: zone, zonesUnlocked: zone, wave: waves, enemyName: boss.name, bossFired: [], enemyHp: Math.floor(boss.hpMax * pct / 100) }
}

const vieDuBoss = async (monde) => {
  await monde.page.evaluate(() => window.dispatchEvent(new Event('beforeunload')))
  const { enemyHp, currentZone } = await monde.page.evaluate(() => JSON.parse(localStorage.getItem('croisade.save')))
  return Math.round(enemyHp / zoneAt(currentZone).boss.hpMax * 100)
}

Then('la Légende fait tomber un boss de {int} à {int} points de vie sur {int} avec la Pluie de lances', function (avant, apres, max) {
  assert.equal(lancesRain({ owned: ['lances'], fighting: { soldat: 1 }, trained: QUATRIEME, hp: avant, hpMax: max }), apres)
})

Given('une Légende armée de {string}, face au boss de la zone {int} à {int} % de sa vie', function (nom, zone, pct) {
  this.partie = faceAuBoss(nom, zone, pct)
})

Then('la Légende joue la scène {string} et laisse au boss {int} % de sa vie', async function (scene, pct) {
  const jouee = async () => (await this.page.locator(`.scene.${scene}`).count()) > 0
  await attendre(this, jouee, `la scène « ${scene} » n'a pas paru`)
  assert.equal(await vieDuBoss(this), pct)
})

const geant = (hp, crushed = false) => geantCrushes({ owned: ['geant'], fighting: { champion: 1 }, trained: QUATRIEME, hp, hpMax: 1000, crushed })

Then('la Légende avec le Géant laisse à un boss de {int} points de vie sur 1000 {string}', function (avant, apres) {
  assert.equal(String(geant(avant) ?? avant), apres)
})

Then('la Légende avec le Géant déjà passé laisse au boss ses {int} points de vie', function (hp) {
  assert.equal(geant(hp, true), null)
})

Then('la Légende laisse au boss {int} % de sa vie sans rejouer la scène', async function (pct) {
  await this.page.waitForTimeout(2500)
  assert.equal(await this.page.locator('.scene').count(), 0)
  assert.equal(await vieDuBoss(this), pct)
})

Then('la Légende lance le Jugement contre un boss neuf mais pas contre un boss déjà jugé', function () {
  const boss = { owned: ['jugement'], fighting: { paladin: 1 }, trained: QUATRIEME }
  assert.equal(jugementRises({ ...boss, judged: false }), true)
  assert.equal(jugementRises({ ...boss, judged: true }), false)
})

When('la Légende laisse le sablier se vider', async function () {
  await this.page.clock.install()
  await apresRechargement(this, () => this.page.reload())
  await this.page.clock.runFor(60500)
})

Given('la Légende n\'a porté ses troupes qu\'à un niveau sous la quatrième étoile', function () {
  this.partie = { ...this.partie, troopUpgrades: SOUS_LA_QUATRIEME }
})

Then('la Légende endormie ne joue aucune scène et ne mène pas à la vague {int}', async function (vague) {
  await this.page.waitForTimeout(2500)
  assert.equal(await this.page.locator('.scene').count(), 0)
  assert.equal(await this.page.getByText(`Vague ${vague} /`).count(), 0)
})

Then('la Légende endormie ne joue aucune scène et laisse au boss {int} % de sa vie', async function (pct) {
  await this.page.waitForTimeout(2500)
  assert.equal(await this.page.locator('.scene').count(), 0)
  assert.equal(await vieDuBoss(this), pct)
})

Then('la Légende annonce que {string} s\'éveille à la quatrième étoile du {string}', async function (nom, troupe) {
  await ouvrirOnglet(this, 'Troupes')
  const texte = await ligne(this, nom).locator('.troupe-sommeil').textContent()
  assert.ok(texte.includes(`S'éveille à la 4ᵉ étoile du ${troupe}`), texte)
})

const fiche = (monde, troupe) => monde.page.locator(`.barracks-troop[data-troop="${troupe}"]`)
const etoiles = (monde, troupe) => fiche(monde, troupe).locator('.barracks-role .stars')

Given('une Légende encore inconnue, avec le {string} à trois étoiles', function (troupe) {
  this.partie = { troopUpgrades: { [troupe]: RANK_LEVELS.at(-1) }, counts: { [troupe]: 1 } }
})

Given('la Légende a débloqué {string} et le {string} est au niveau {int}', function (nom, troupe, niveau) {
  this.partie = { ...this.partie, counts: { [troupe]: 1 }, legendTroops: [legende(nom).id], troopUpgrades: { [troupe]: niveau }, gold: 1e12 }
})

When('la Légende me fait entraîner {int} fois le {string}', async function (fois, troupe) {
  for (let i = 0; i < fois; i++) await fiche(this, troupe).locator('.barracks-train').click()
})

When('la Légende me fait monter le {string} au maximum', async function (troupe) {
  await fiche(this, troupe).locator('.barracks-max').click()
})

Then('la Légende renvoie le {string} à l\'écran Légende', async function (troupe) {
  const texte = await fiche(this, troupe).locator('.barracks-sommeil').textContent()
  assert.ok(texte.includes('se débloque à l\'écran Légende, 100 points'), texte)
  assert.equal(await etoiles(this, troupe).locator('.fourth.missing').count(), 1)
})

Then('la Légende compte au {string} {int} étoiles sur {int}', async function (troupe, rang, total) {
  const libelle = async () => (await etoiles(this, troupe).getAttribute('aria-label')).startsWith(`Rang ${rang} sur ${total}`)
  await attendre(this, libelle, `le ${troupe} n'a pas ${rang} étoiles sur ${total}`)
})

Then('la Légende montre la quatrième étoile du {string} endormie', async function (troupe) {
  assert.equal(await etoiles(this, troupe).locator('.fourth.asleep').count(), 1)
})

Then('la Légende n\'offre aucune évolution au {string}', async function (troupe) {
  const bouton = fiche(this, troupe).locator('.barracks-train')
  assert.ok(await bouton.isDisabled())
  assert.ok((await bouton.textContent()).includes('Entraînement au maximum'))
})
