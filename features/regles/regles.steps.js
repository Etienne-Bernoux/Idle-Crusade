import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { TROOP_ORDER, TROOPS, zoneAt } from '../../src/lib/content.js'
import { autoRecruitPick } from '../../src/lib/economy.js'
import { SERMENTS } from '../../src/lib/serments.js'
import { TREE } from '../../src/lib/tree.js'
import { reglesDe, placer, tresorDuBoss, gainDeRecrue } from '../../src/lib/regles.js'
import { exportSave } from '../../src/lib/save.js'
import { verreNeuf, ecouler, retourner, sableGarde, reprendre } from '../../src/lib/sablier.js'
import { pouvoirsActifs, placesEnPlus } from '../../src/lib/pouvoirs.js'
import { attendre, apresRechargement, ouvrirLeJeu, ouvrirLeSac } from '../_commun/navigateur.js'
import { voieEffects } from '../../src/lib/route.js'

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
  const lue = async () => (await pastille(this).count()) === 1 && (await pastille(this).innerText()).replace(/\u202f/g, ' ').includes(texte)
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
  const { currentZone, deepestEver } = this.partie
  this.partie = { ...this.partie, biome: 'neant', deepestEver: Math.max(deepestEver, 11), enemyName: zoneAt(currentZone, 'neant').boss.name }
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

const BLESSURE = 0.5

const entamee = (zone, counts, cible, boss) => ({
  ...partie(zone, counts), enemyName: cible.name, enemyHp: Math.round(cible.hpMax * BLESSURE),
  ...(boss ? { wave: 999 } : {}),
})

Given('la règle d\'une partie entamée en zone {int} avec {string}', function (zone, texte) {
  this.partie = entamee(zone, armee(texte), zoneAt(zone).mobs[0], false)
})

Given('la règle d\'une partie entamée contre le boss de la zone {int}, deux annonces passées', function (zone) {
  this.partie = { ...entamee(zone, armee('10 paysans'), zoneAt(zone).boss, true), bossFired: [0, 1], bossMissed: ['carapace'] }
})

const eveil = (id) => {
  const noeud = TREE.find(n => n.id === id)
  return [...[noeud.requires ?? []].flat().flatMap(eveil), id]
}

Given('la règle d\'une partie au boss de la zone {int} affaibli par {int} reliques portées', function (zone, nombre) {
  const portees = [
    ['arme', 'lame_rouillee'], ['armure', 'cotte_maille'],
  ].slice(0, nombre).map(([slot, defId], uid) => [slot, { uid: uid + 1, defId, rarity: 'commun', level: 0, equippedAt: 0 }])
  this.partie = {
    ...partie(zone, armee('10 paysans')), wave: 999, treeNodes: eveil('reliques-merveille3'),
    equipped: Object.fromEntries(portees), nextReliqueUid: nombre + 1,
  }
})

Then('le sablier de la règle voit l\'ennemi revenir à {int} % de sa vie', async function (part) {
  const lu = await vie(this)
  assert.ok(Math.abs(lu - part) < 0.5, `PV à ${lu} %`)
})

Given('la règle rend cet ennemi doré', function () {
  this.partie = { ...this.partie, golden: true }
})

Given('le jeu est ouvert, horloge du sablier en main', async function () {
  await ouvrirLeJeu(this)
  await this.page.clock.install()
  await apresRechargement(this, () => this.page.reload())
  await this.page.clock.pauseAt(Date.now() + 500)
})

const temps = (monde) => monde.page.locator('.sablier-temps')
const lireTemps = async (monde) => (await temps(monde).innerText()).replace(/\u202f/g, ' ').trim()
const vie = (monde) => monde.page.locator('.hp-fill').evaluate(e => parseFloat(e.style.width))

When('le sablier de la règle s\'écoule pendant {int} secondes', async function (secondes) {
  await this.page.clock.runFor(secondes * 1000)
})

When('le sablier de la règle saute {int} minutes d\'absence', async function (minutes) {
  await this.page.clock.fastForward(minutes * 60000)
})

When('le sablier de la règle attend {int} secondes dans un onglet caché', async function (secondes) {
  const cacher = (valeur) => this.page.evaluate((cache) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => cache })
    document.dispatchEvent(new Event('visibilitychange'))
  }, valeur)
  await cacher(true)
  await this.page.clock.runFor(secondes * 1000)
  await cacher(false)
})

const FENETRES = {
  'Réglages': { ouvrir: '.header-btn[title^="Sauvegarder"]', fermer: '.modal .modal-btn.ghost:has-text("Fermer")' },
  'Statistiques': { ouvrir: '.header-btn.stats', fermer: '.stats-close' },
  'Sac': { ouvrir: '.bag-open', fermer: '.modal-btn.ghost:has-text("Fermer")' },
}

When('la règle attend {int} secondes derrière la fenêtre {string}', async function (secondes, nom) {
  this.fenetre = FENETRES[nom]
  await this.page.locator(this.fenetre.ouvrir).click()
  await this.page.clock.runFor(1000)
  this.avantAttente = await lireTemps(this)
  await this.page.clock.runFor(secondes * 1000)
  assert.equal(await lireTemps(this), this.avantAttente)
})

Then('le sablier de la règle reprend une fois la fenêtre fermée', async function () {
  await this.page.locator(this.fenetre.fermer).last().click()
  await this.page.clock.runFor(4000)
  assert.ok(parseInt(await lireTemps(this), 10) < parseInt(this.avantAttente, 10))
})

Then('le sablier de la règle affiche {string}', async function (attendu) {
  await attendre(this, async () => (await lireTemps(this)) === attendu, `le sablier n'affiche pas ${attendu}`)
})

Then('le sablier de la règle compte au plus {string}', async function (plafond) {
  const lu = async () => {
    if (await this.page.locator('.sablier').count() !== 1) return false
    const reste = parseInt(await lireTemps(this), 10)
    return reste > 0 && reste <= parseInt(plafond, 10)
  }
  await attendre(this, lu, `le sablier ne compte pas au plus ${plafond}`)
})

When('le sablier de la règle coule en temps réel pendant {int} secondes', async function (secondes) {
  await this.page.waitForTimeout(secondes * 1000)
})

Then('le sablier de la règle n\'est pas là', async function () {
  assert.equal(await this.page.locator('.sablier').count(), 0)
})

Then('le sablier de la règle est marqué {string}', async function (marque) {
  assert.equal((await this.page.locator('.sablier-double').innerText()).trim(), marque)
})

Then('le sablier de la règle n\'est pas doublé', async function () {
  assert.equal(await this.page.locator('.sablier-double').count(), 0)
})

Then('le sablier de la règle voit l\'ennemi reprendre ses forces', async function () {
  assert.ok(await vie(this) > 99, `PV à ${await vie(this)} %`)
})

Then('le sablier de la règle voit l\'ennemi garder ses blessures', async function () {
  const reste = await vie(this)
  assert.ok(reste > 0 && reste < 100 * BLESSURE + 0.01, `PV à ${reste} %`)
})

Then('le sablier de la règle a oublié les annonces du boss', async function () {
  assert.equal(await this.page.locator('.telegraph, .breach').count(), 0)
  await this.page.clock.runFor(10000)
  const sauvee = await this.page.evaluate(() => JSON.parse(localStorage.getItem('croisade.save')))
  assert.deepEqual([sauvee.bossFired, sauvee.bossMissed], [[], []])
})

Then('le sablier de la règle laisse à l\'ennemi son or', async function () {
  assert.equal(await this.page.locator('.enemy-sprite.golden').count(), 1)
})

When('la règle se joue sans animations', async function () {
  await this.page.emulateMedia({ reducedMotion: 'reduce' })
})

Then('le sablier de la règle presse sans trembler', async function () {
  const barre = this.page.locator('.sablier.presse')
  assert.equal(await barre.count(), 1)
  assert.equal(await barre.evaluate(e => getComputedStyle(e).animationName), 'none')
})

const col = (monde) => monde.page.locator('.carrefour-voie', { hasText: 'Le col étroit' })

When('la règle offre le carrefour et le col est pris', async function () {
  await col(this).click({ timeout: 20000 })
})

Then('la règle n\'offre pas le col au carrefour', async function () {
  await this.page.locator('.carrefour-voie').first().waitFor({ timeout: 20000 })
  assert.equal(await col(this).count(), 0)
})

Then('la règle garde la voie {string} près de la zone', async function (nom) {
  await attendre(this, async () => (await this.page.locator('.puce-voie', { hasText: nom }).count()) === 1, `${nom} n'est pas nommé`)
})

Given('la règle passe par le col', function () {
  this.partie = { ...this.partie, voie: 'etroit' }
})

Then('la règle laisse {int} légendaire dans le sac', async function (nombre) {
  const lue = async () => {
    const partie = await this.page.evaluate(() => JSON.parse(localStorage.getItem('croisade.save')))
    return partie.inventory.length > 0 && partie.inventory.filter(r => r.rarity === 'legendaire').length === nombre
  }
  await attendre(this, lue, `${nombre} légendaire attendu`)
})


const MYTHIQUES = { arme: 'hache_brisee', armure: 'cotte_maille', banniere: 'oriflamme', amulette: 'amulette_os' }

Given('la règle porte une relique mythique à l\'emplacement {string}', function (slot) {
  const relique = { uid: 1, defId: MYTHIQUES[slot], rarity: 'mythique', level: 0, equippedAt: 0 }
  this.partie = { ...this.partie, equipped: { ...this.partie.equipped, [slot]: relique }, nextReliqueUid: 2 }
})

Then('la règle de la plaie, sur un ennemi parti à {int} et tombé à {int}, le remonte à {int}', function (depart, reste, vie) {
  const pouvoirs = pouvoirsActifs({ arme: { rarity: 'mythique' } })
  assert.equal(reprendre(reste, depart, pouvoirs), vie)
})

Then('la règle du sablier gardé, avec {int} battements restants, ajoute {int} au verre suivant', function (reste, gardes) {
  assert.equal(sableGarde({ taille: 75, reste }), gardes)
})

Given('la règle d\'une partie au boss de la zone {int} qui lance sa carapace', function (zone) {
  this.partie = {
    ...entamee(zone, armee('10 paysans'), zoneAt(zone).boss, true),
    bossFired: [0, 1], bossMissed: [], bossPending: 'carapace', bossTicksLeft: 3,
  }
})

Given('la règle n\'a plus qu\'un point de vie à abattre', function () {
  this.partie = { ...this.partie, enemyHp: 1 }
})

Then('le sablier de la règle montre la part perdue pour de bon', async function () {
  assert.equal(await this.page.locator('.hp-plaie').count(), 1)
})

When('le sablier de la règle attend la faille ouverte par la percée', async function () {
  await this.page.locator('.active-btn', { hasText: 'Percée' }).click({ force: true })
  for (let i = 0; i < 8 && !(await this.page.locator('.breach').count()); i++) await this.page.clock.runFor(800)
  assert.equal(await this.page.locator('.breach').count(), 1)
})

Then('le sablier de la règle est gelé et ne bouge pas tant que la faille dure', async function () {
  assert.equal(await this.page.locator('.sablier.gele').count(), 1)
  this.avantAttente = await lireTemps(this)
  await this.page.clock.runFor(2400)
  assert.equal(await this.page.locator('.breach').count(), 1)
  assert.equal(await lireTemps(this), this.avantAttente)
})

Then('le sablier de la règle reprend après la faille', async function () {
  await this.page.clock.runFor(8000)
  assert.equal(await this.page.locator('.sablier.gele').count(), 0)
  assert.ok(parseInt(await lireTemps(this), 10) < parseInt(this.avantAttente, 10))
})

Then('le sablier de la règle compte un verre sans sable gardé', async function () {
  const lu = await lireTemps(this)
  assert.ok(['12 s', '60 s'].includes(lu), `le verre compte ${lu}`)
})

Then('le sablier de la règle ne rappelle plus le sable gardé', async function () {
  await attendre(this, async () => (await this.page.locator('.sablier-recu').count()) === 0, 'le sable gardé reste affiché')
})

const sousBanniere = () => ({ placesEnPlus: placesEnPlus(pouvoirsActifs({ banniere: { rarity: 'mythique' } })) })

Then('la règle de la zone {int}, sous la bannière mythique, laisse {int} places au combat', function (zone, attendu) {
  assert.equal(reglesDe(zone, null, sousBanniere()).limite ?? 0, attendu)
})

Then('la règle de la zone {int}, par le col et sous la bannière mythique, laisse {int} places au combat', function (zone, attendu) {
  assert.equal(reglesDe(zone, null, { ...voieEffects('etroit'), ...sousBanniere() }).limite, attendu)
})

Given('la règle garde une bannière mythique dans le sac', function () {
  const banniere = (uid, rarity) => ({ uid, defId: MYTHIQUES.banniere, rarity, level: 0 })
  this.partie = { ...this.partie, inventory: [banniere(1, 'mythique'), banniere(2, 'legendaire')], nextReliqueUid: 3 }
})

When('la règle porte la bannière {string} tirée du sac', async function (rarete) {
  await ouvrirLeSac(this)
  await this.page.locator('.relic-item', { hasText: rarete }).click()
  await this.page.keyboard.press('Escape')
})

Then('le jeton annonce {string} au total', async function (attendu) {
  const lu = async () => (await this.page.locator('.jetons-total').innerText()).trim() === attendu
  await attendre(this, lu, `total « ${attendu} » absent`)
})
