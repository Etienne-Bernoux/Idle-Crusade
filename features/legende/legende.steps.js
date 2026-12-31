import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { PANTHEON, canEnterLegende, legendeGain, pantheonEffects, buyPantheon, buyPantheonMax, respecPantheon, emptyPantheon, buySacre, pantheonRate } from '../../src/lib/legende.js'
import { attendre, ouvrirOnglet } from '../_commun/navigateur.js'

const voie = (nom) => PANTHEON.find(v => v.name === nom)
const propre = (texte) => texte.replace(/\s+/g, ' ').trim()

const partieEnLegende = (zone) => ({
  currentZone: zone, zonesUnlocked: zone, zonesCleared: zone - 1, deepestEver: zone, legendeDeepest: zone,
  counts: { paysan: 100, soldat: 0, chevalier: 0, champion: 0, paladin: 0 },
})

async function colonne(monde, classe) {
  const lignes = await monde.page.locator(`.crusade-col.${classe} li`).allTextContents()
  return lignes.map(l => propre(l).replace(/^\S+ /, ''))
}

Then('la Légende est {string} quand la zone {int} est la plus profonde atteinte', function (etat, zone) {
  assert.equal(canEnterLegende(zone) ? 'ouverte' : 'fermée', etat)
})

Then('la Légende donne {int} points quand la zone {int} est la plus profonde atteinte', function (points, zone) {
  assert.equal(legendeGain(zone), points)
})

Then('le Panthéon {string} au niveau {int} multiplie {string} par {nombre} et rien d\'autre', function (nom, niveau, force, facteur) {
  const { id, effect, desc } = voie(nom)
  assert.equal(desc, force)
  const attendu = { dmgMult: 1, goldMult: 1, relicMult: 1, gloireMult: 1, [effect]: facteur }
  assert.deepEqual(pantheonEffects({ [id]: niveau }), attendu)
})

Then('le Panthéon sacré {string} au niveau {int} multiplie sa force par {nombre}', function (nom, niveau, facteur) {
  const { id, effect } = voie(nom)
  const obtenu = pantheonEffects({ [id]: niveau }, pantheonRate(true))[effect]
  assert.ok(Math.abs(obtenu - facteur) < 1e-9, `${obtenu}`)
})

Then('le Panthéon sacré s\'obtient avec {nombre} points et en laisse {int}', function (points, reste) {
  assert.deepEqual(buySacre(false, points), { points: reste })
})

Then('le Panthéon sacré est refusé avec {int} points', function (points) {
  assert.equal(buySacre(false, points), null)
})

Then('le Panthéon déjà sacré refuse un second Sacre avec {nombre} points', function (points) {
  assert.equal(buySacre(true, points), null)
})

Then('le Panthéon fait passer une voie du niveau {int} au niveau {int} pour un point', function (niveau, suivant) {
  for (const { id } of PANTHEON) {
    const achat = buyPantheon({ [id]: niveau }, id, 3)
    assert.deepEqual([achat.levels[id], achat.points], [suivant, 2])
  }
})

Then('le Panthéon refuse tout niveau quand il ne reste aucun point', function () {
  for (const { id } of PANTHEON) assert.equal(buyPantheon(emptyPantheon(), id, 0), null)
})

Then('le Panthéon avec {int} points monte une voie de {int} niveaux et en garde {int}', function (points, lot, reste) {
  for (const { id } of PANTHEON) {
    const achat = buyPantheon(emptyPantheon(), id, points, lot)
    assert.deepEqual([achat.levels[id], achat.points], [lot, reste])
  }
})

Then('le Panthéon avec {int} points refuse de monter une voie de {int} niveaux', function (points, lot) {
  for (const { id } of PANTHEON) assert.equal(buyPantheon(emptyPantheon(), id, points, lot), null)
})

Then('le Panthéon avec {int} points monte une voie de {int} niveaux au maximum et n\'en garde aucun', function (points, niveaux) {
  for (const { id } of PANTHEON) {
    const achat = buyPantheonMax(emptyPantheon(), id, points)
    assert.deepEqual([achat.levels[id], achat.points], [niveaux, 0])
  }
})

Then('le Panthéon redistribué avec {int} points en réserve et les voies aux niveaux {int}, {int}, {int} et {int} rend {int} points et des voies à zéro', function (reserve, a, b, c, d, total) {
  const niveaux = Object.fromEntries(PANTHEON.map((v, i) => [v.id, [a, b, c, d][i]]))
  assert.deepEqual(respecPantheon(niveaux, reserve), { levels: emptyPantheon(), points: total })
})

Given('une Légende encore fermée, la zone {int} étant la plus profonde atteinte', function (zone) {
  this.partie = partieEnLegende(zone)
})

Given('une Légende encore fermée avec {int} points à placer', function (points) {
  this.partie = { ...partieEnLegende(8), legendeCount: 1, legendePoints: points }
})

Given('une Légende prête, la zone {int} étant la plus profonde atteinte, avec {int} Gloire et le Cierge de Croisade acquis', function (zone, gloire) {
  this.partie = { ...partieEnLegende(zone), gloire, treeNodes: ['racine'] }
})

Given('une Légende déjà vécue, avec {int} points à placer', function (points) {
  this.partie = { ...partieEnLegende(14), legendeCount: 1, legendePoints: points }
})

When('je consulte l\'onglet {string} de la Légende', async function (nom) {
  await ouvrirOnglet(this, nom)
})

Then('la Légende propose les onglets {string}, {string} et {string}', async function (a, b, c) {
  assert.deepEqual((await this.page.getByRole('tab').allTextContents()).map(propre), [a, b, c])
})

Then('la Légende s\'ouvre sur l\'onglet {string}', async function (nom) {
  const choisi = async () => propre(await this.page.locator('[role="tab"][aria-selected="true"]').textContent()) === nom
  await attendre(this, choisi, `l'onglet « ${nom} » n'est pas choisi`)
})

Then('la Légende garde {string} en vue sur chaque onglet', async function (texte) {
  for (const nom of ['Entrer', 'Troupes', 'Panthéon']) {
    await ouvrirOnglet(this, nom)
    assert.equal(propre(await this.page.locator('.solde').textContent()), `✨ ${texte}`)
    assert.ok(await this.page.locator('.solde').isVisible())
  }
})

When('je choisis {string} au Panthéon', async function (libelle) {
  await ouvrirOnglet(this, 'Panthéon')
  await this.page.locator('.modal .buy-modes').getByRole('button', { name: libelle, exact: true }).click()
})

When('je place au Panthéon des points sur {string}', async function (nom) {
  await ouvrirOnglet(this, 'Panthéon')
  await this.page.locator('.modal .biome-option', { hasText: nom }).click()
})

When('je confirme la redistribution des points de Légende', async function () {
  await ouvrirOnglet(this, 'Panthéon')
  await this.page.locator('.modal .respec').click()
  await this.page.locator('.modal.confirmation .modal-btn.primary').click()
  const fermee = async () => (await this.page.locator('.modal.confirmation').count()) === 0
  await attendre(this, fermee, 'la confirmation est restée ouverte')
})

When('j\'entre de nouveau dans la Légende', async function () {
  await ouvrirOnglet(this, 'Entrer')
  await this.page.locator('.modal .modal-btn.primary', { hasText: 'Légende' }).click()
})

Then('le Panthéon refuse de placer sur {string}', async function (nom) {
  await ouvrirOnglet(this, 'Panthéon')
  const bouton = this.page.locator('.modal .biome-option', { hasText: nom })
  await attendre(this, () => bouton.isDisabled(), `« ${nom} » accepte encore des points`)
})

Then('la redistribution des points de Légende est {string}', async function (etat) {
  await ouvrirOnglet(this, 'Panthéon')
  const bouton = this.page.locator('.modal .respec')
  const atteint = async () => (await bouton.isDisabled()) === (etat === 'refusée')
  await attendre(this, atteint, `la redistribution n'est pas ${etat}`)
  assert.ok(await bouton.isVisible())
})

Then('la Légende promet {string} points', async function (gain) {
  assert.equal(propre(await this.page.textContent('.crusade-gain-value')), gain)
})

Then('la Légende annonce qu\'on perd :', async function (table) {
  assert.deepEqual(await colonne(this, 'lost'), table.raw().map(([ligne]) => ligne))
})

Then('la Légende annonce qu\'on garde :', async function (table) {
  assert.deepEqual(await colonne(this, 'kept'), table.raw().map(([ligne]) => ligne))
})

Then('la Légende a ramené à {string} sans Gloire ni nœud acquis', async function (zone) {
  const arrive = async () => (await this.page.textContent('.zone-name')).trim() === zone
  await attendre(this, arrive, `on n'est pas revenu à « ${zone} »`)
  assert.equal(propre(await this.page.textContent('.resource.gloire .value')), '0')
  const sauvee = await this.page.evaluate(() => JSON.parse(localStorage.getItem('croisade.save')))
  assert.deepEqual([sauvee.treeNodes, sauvee.gloire, sauvee.legendePoints], [[], 0, 10])
})
