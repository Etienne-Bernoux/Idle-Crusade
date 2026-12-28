import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { TROOP_ORDER, TROOPS, zoneAt } from '../../src/lib/content.js'
import { autoRecruitPick } from '../../src/lib/economy.js'
import { SERMENTS } from '../../src/lib/serments.js'
import { reglesDe, placer, tresorDuBoss, gainDeRecrue } from '../../src/lib/regles.js'
import { exportSave } from '../../src/lib/save.js'
import { verreNeuf, ecouler, retourner } from '../../src/lib/sablier.js'
import { attendre } from '../_commun/navigateur.js'

const PLURIELS = { paysan: 'paysans', soldat: 'soldats', chevalier: 'chevaliers', champion: 'champions', paladin: 'paladins' }

function armee(texte) {
  const counts = Object.fromEntries(TROOP_ORDER.map(id => [id, 0]))
  for (const morceau of texte.split(', ')) {
    const [nombre, pluriel] = morceau.split(' ')
    const id = TROOP_ORDER.find(t => PLURIELS[t] === pluriel)
    assert.ok(id, `troupe inconnue : ${pluriel}`)
    counts[id] = Number(nombre)
  }
  return counts
}

const socleDePartie = (await import('../../scripts/verif/_socle.mjs')).SAVE()

const places = (limite) => (limite ? `${limite} soldats` : 'tout le monde')
const serment = (nom) => Object.values(SERMENTS).find(s => s.name === nom).id

function choixAutomatique(zone, texte, troupe) {
  const counts = armee(texte)
  const { limite } = reglesDe(zone)
  const gain = gainDeRecrue({ troops: TROOPS, counts, limite, repos: [], upgrades: {}, companions: [] }, troupe)
  return autoRecruitPick([{ id: troupe, cost: 1, dps: gain }], 1)
}

Then('la règle de la zone {int} laisse {string} au combat', function (zone, attendu) {
  assert.equal(places(reglesDe(zone).limite), attendu)
})

const duree = (ticks) => `${ticks * 0.8} s`

Then('la règle de la zone {int} retourne le sablier après {string} et {string} au boss', function (zone, ennemi, boss) {
  const { sable } = reglesDe(zone)
  assert.deepEqual(sable ? [duree(sable.ticks), duree(sable.ticksBoss)] : ['jamais', 'jamais'], [ennemi, boss])
})

Then('la règle du sablier de la zone {int} se vide après {string}', function (zone, attendu) {
  let verre = verreNeuf(reglesDe(zone).sable.ticks)
  const vides = []
  while (vides.length < attendu.split(', ').length) {
    verre = ecouler(verre)
    if (verre.reste > 0) continue
    vides.push(duree(verre.taille))
    verre = retourner(verre)
  }
  assert.equal(vides.join(', '), attendu)
})

Then('la règle de la zone {int}, sur {string}, aligne {string}', function (zone, possedes, alignes) {
  assert.deepEqual({ ...armee(alignes) }, placer(armee(possedes), reglesDe(zone).limite))
})

Then('la règle de la zone {int} laisse {string} au combat sous le {string}', function (zone, attendu, nom) {
  assert.equal(places(reglesDe(zone, serment(nom)).limite), attendu)
})

Then('la règle de la zone {int}, champ plein avec {string}, n\'achète aucun {string}', function (zone, texte, troupe) {
  assert.equal(choixAutomatique(zone, texte, troupe), null)
})

Then('la règle de la zone {int}, champ plein avec {string}, achète toute seule un {string}', function (zone, texte, troupe) {
  assert.equal(choixAutomatique(zone, texte, troupe), troupe)
})

const partie = (zone, counts) => ({
  gold: 0, counts, currentZone: zone, zonesUnlocked: zone, zonesCleared: zone - 1, deepestEver: zone - 1,
})

Given('la règle d\'une partie calée en zone {int} avec {string}', function (zone, texte) {
  this.partie = partie(zone, armee(texte))
})

Given('la règle d\'une partie calée devant le boss de la zone {int}', function (zone) {
  this.partie = { ...partie(zone, armee('900 paladins')), wave: 999, enemyHp: 1, enemyName: zoneAt(zone).boss.name }
})

Given('la règle d\'une partie prête à repartir, déjà allée en zone {int}', function (record) {
  this.partie = {
    ...partie(12, armee('1000 paysans')), deepestEver: record, legendeDeepest: record, wavesCleared: 400,
  }
})

Given('la règle est tue par un serment', function () {
  this.partie = { ...this.partie, serment: { id: 'solde', cible: 99 } }
})

When('la règle attend après le choix de l\'Avant-garde', async function () {
  await this.page.locator('.section-biomes summary').click()
  await this.page.locator('.depart-option', { hasText: 'Avant-garde' }).click()
  await this.page.locator('.modal-btn.primary', { hasText: 'Croisade' }).click()
})

const pastille = (monde) => monde.page.locator('.puce-regle')

Then('la règle reste affichée : {string}', async function (texte) {
  const lue = async () => (await pastille(this).count()) === 1 && (await pastille(this).innerText()).includes(texte)
  await attendre(this, lue, `la pastille « ${texte} » manque`)
})

Then('la règle n\'affiche rien', async function () {
  assert.equal(await pastille(this).count(), 0)
})

Then('la règle laisse au combat {string}', async function (texte) {
  const attendus = armee(texte)
  await this.page.locator('.header-btn.stats').click()
  await this.page.waitForSelector('.modal')
  for (const id of TROOP_ORDER) {
    const ligne = this.page.locator(`li.row[data-troop="${id}"] .row-name`)
    if (!attendus[id]) {
      assert.equal(await ligne.count(), 0, `${id} ne devrait pas combattre`)
      continue
    }
    const nombre = String(attendus[id])
    const lue = async () => (await ligne.innerText()).replace(/\s/g, '').includes(`:${nombre}×`)
    await attendre(this, lue, `${id} : ${nombre} au combat introuvable`)
  }
})

const jeton = (monde, troupe) => monde.page.locator(`[data-jeton="${troupe}"]`)

When('le jeton {string} est touché', async function (troupe) {
  await jeton(this, troupe).click()
})

Then('le jeton {string} montre {string} au combat et {string} au camp', async function (troupe, combat, camp) {
  const lue = async () => {
    const cible = jeton(this, troupe)
    const auCombat = (await cible.locator('.jeton-combat').innerText()).trim()
    const auCamp = (await cible.locator('.jeton-camp').textContent()).replace(/\D/g, '')
    return auCombat === combat && auCamp === camp
  }
  await attendre(this, lue, `${troupe} : ${combat} au combat et ${camp} au camp attendus`)
})

Then('le jeton annonce la force de l\'armée', async function () {
  const lue = async () => /Force de l'armée : [+−]/.test(await this.page.locator('.jetons-message').innerText())
  await attendre(this, lue, 'aucun message de force')
})

Then('le jeton n\'est plus proposé', async function () {
  assert.equal(await this.page.locator('[data-jeton]').count(), 0)
})

Then('la règle fait du boss de la zone {int} un boss {string}', function (zone, attendu) {
  assert.equal(tresorDuBoss(zone) ? 'à Trésor' : 'ordinaire', attendu)
})

Then('la règle ne réserve aucun Trésor au boss de la zone {int} sous le {string}', function (zone, nom) {
  assert.equal(tresorDuBoss(zone, serment(nom)), false)
})

Given('la règle se joue au Néant', function () {
  this.partie = { ...this.partie, biome: 'neant', enemyName: 'Le Néant' }
})

Then('la règle laisse {int} légendaire dans le sac et lance le Ban', async function (nombre) {
  const lue = async () => {
    const partie = await this.page.evaluate(() => JSON.parse(localStorage.getItem('croisade.save')))
    return partie.inventory.filter(r => r.rarity === 'legendaire').length === nombre && partie.elan?.id === 'ban'
  }
  await attendre(this, lue, `${nombre} légendaire et le Ban attendus`)
})

Then('le jeton {string} refuse le camp', async function (troupe) {
  await this.page.waitForSelector(`[data-jeton="${troupe}"].secoue`, { timeout: 5000 })
  assert.equal(await jeton(this, troupe).getAttribute('aria-pressed'), 'false')
})

Given('la règle d\'une partie calée devant le boss de la zone {int} avec {string}', function (zone, texte) {
  this.partie = { ...partie(zone, armee(texte)), wave: 999, enemyHp: 1, enemyName: zoneAt(zone).boss.name }
})

Then('la règle n\'annonce aucun retour du camp', async function () {
  assert.equal(await this.page.getByText('Toute l\'armée revient !').count(), 0)
})

When('la règle commence pendant que le joueur est absent', async function () {
  await this.page.clock.install()
  await this.page.clock.pauseAt(Date.now() + 500)
  await this.page.reload()
  await this.page.waitForSelector('.game')
  await this.page.clock.fastForward(20000)
})

When('la règle arrive avec le code d\'une partie de la zone {int}', async function (zone) {
  const code = exportSave({ ...socleDePartie, ...partie(zone, armee('1000 paysans')) })
  await this.page.locator('.header-btn', { hasText: 'Réglages' }).click()
  await this.page.locator('textarea[placeholder^="IDLECRUSADE"]').fill(code)
  await this.page.getByRole('button', { name: 'Remplacer ma partie par celle-ci' }).click()
})

Given('la règle d\'une partie prête à repartir, les {string} au camp', function (pluriel) {
  const id = TROOP_ORDER.find(t => PLURIELS[t] === pluriel)
  this.partie = {
    ...partie(14, armee('20 chevaliers, 1000 paysans')), legendeDeepest: 14, wavesCleared: 400, repos: [id],
  }
})

When('la règle repart après confirmation', async function () {
  await this.page.locator('.modal .modal-btn.primary').last().click()
})

Then('la règle n\'a plus personne au camp', async function () {
  const lue = async () => {
    const sauvee = await this.page.evaluate(() => JSON.parse(localStorage.getItem('croisade.save')))
    return sauvee.currentZone === 1 && sauvee.repos.length === 0
  }
  await attendre(this, lue, 'le camp n\'a pas été vidé')
})
