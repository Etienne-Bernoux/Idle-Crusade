import { Given, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { PANTHEON, canEnterLegende, legendeGain, pantheonEffects, buyPantheon, emptyPantheon } from '../../src/lib/legende.js'
import { attendre } from '../_commun/navigateur.js'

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

Then('le Panthéon fait passer une voie du niveau {int} au niveau {int} pour un point', function (niveau, suivant) {
  for (const { id } of PANTHEON) {
    const achat = buyPantheon({ [id]: niveau }, id, 3)
    assert.deepEqual([achat.levels[id], achat.points], [suivant, 2])
  }
})

Then('le Panthéon refuse tout niveau quand il ne reste aucun point', function () {
  for (const { id } of PANTHEON) assert.equal(buyPantheon(emptyPantheon(), id, 0), null)
})

Given('une Légende encore fermée, la zone {int} étant la plus profonde atteinte', function (zone) {
  this.partie = partieEnLegende(zone)
})

Given('une Légende prête, la zone {int} étant la plus profonde atteinte, avec {int} Gloire et le Cierge de Croisade acquis', function (zone, gloire) {
  this.partie = { ...partieEnLegende(zone), gloire, treeNodes: ['racine'] }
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
