import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { VOEUX, VOEU_IDS, voeuEffects, unlockedVoeux, resolveVoeu } from '../../src/lib/voeux.js'
import { BRANCHES, TREE, treeEffects } from '../../src/lib/tree.js'
import { passiveEffects } from '../../src/lib/actives.js'
import { zoneAt } from '../../src/lib/content.js'
import { attendre } from '../_commun/navigateur.js'

const voeu = (nom) => {
  const trouve = VOEU_IDS.find(id => VOEUX[id].name === nom)
  assert.ok(trouve, `« ${nom} » est inconnu du jeu`)
  return trouve
}
const noeud = (nom) => {
  const trouve = TREE.find(n => n.name === nom)
  assert.ok(trouve, `« ${nom} » est inconnu de l'Arbre`)
  return trouve.id
}
const bouton = (monde, nom) => monde.page.locator('.active-btn', { hasText: nom })

Then('le vœu {string} annonce le renoncement {string}', function (nom, texte) {
  assert.equal(VOEUX[voeu(nom)].renoncement, texte)
})

Then('le vœu {string} annonce la contrepartie {string}', function (nom, texte) {
  assert.equal(VOEUX[voeu(nom)].contrepartie, texte)
})

Then('le vœu {string} laisse {nombre} fois l\'or, ajoute {int} relique par boss et monte la rareté de {int} crans',
  function (nom, or, reliques, crans) {
    const { goldMult, relicDrops, qualityLevel } = voeuEffects(voeu(nom))
    assert.deepEqual([goldMult, relicDrops, qualityLevel], [or, reliques, crans])
  })

Then('le vœu {string} interdit de lancer les compétences et garde {int} pour cent de leurs effets', function (nom, part) {
  const { mute, passiveActivePct } = voeuEffects(voeu(nom))
  assert.deepEqual([mute, passiveActivePct], [true, part])
})

Then('le vœu {string} laisse {int} emplacement, multiplie son effet par {nombre} et monte la rareté de {int} cran',
  function (nom, emplacements, mult, crans) {
    const { relicSlots, relicMult, qualityLevel } = voeuEffects(voeu(nom))
    assert.deepEqual([relicSlots, relicMult, qualityLevel], [emplacements, mult, crans])
  })

Then('le vœu {string} multiplie la Gloire par {nombre}', function (nom, mult) {
  assert.equal(voeuEffects(voeu(nom)).gloireMult, mult)
})

Then('le vœu absent laisse l\'or, le butin, les compétences et la Gloire intacts', function () {
  const { goldMult, relicDrops, qualityLevel, mute, relicSlots, relicMult, gloireMult } = voeuEffects(null)
  assert.deepEqual(
    [goldMult, relicDrops, qualityLevel, mute, relicSlots, relicMult, gloireMult],
    [1, 0, 0, false, null, 1, 1])
})

Then('le vœu {string} est ouvert avec le seul {string}', function (nom, unique) {
  assert.deepEqual(unlockedVoeux([noeud(unique)]), [voeu(nom)])
})

Then('le vœu {string} reste fermé avec toute la branche {string} sauf ses derniers nœuds', function (nom, branche) {
  const { id } = BRANCHES.find(b => b.name === branche)
  const duLot = TREE.filter(n => n.branch === id)
  const derniers = duLot.filter(n => !duLot.some(autre => autre.requires.includes(n.id)))
  assert.equal(derniers.length, 3)
  const acquis = duLot.filter(n => !derniers.includes(n)).map(n => n.id)
  assert.ok(!unlockedVoeux(acquis).includes(voeu(nom)))
})

Then('le vœu reste introuvable avec {string} et {string}', function (premier, second) {
  assert.deepEqual(unlockedVoeux([noeud(premier), noeud(second)]), [])
})

Then('le vœu {string} retenu avec un arbre vide ne compte pas', function (nom) {
  assert.equal(resolveVoeu(voeu(nom), []), null)
})

Given('le vœu de la branche Guerre est mérité après cinq zones vaincues', function () {
  this.partie = {
    currentZone: 6, zonesUnlocked: 6, zonesCleared: 5, wavesCleared: 70, deepestEver: 5,
    treeNodes: ['racine', noeud('Croisade Sanglante')],
  }
})

Given('le vœu de Fer est en cours', function () {
  this.partie = { voeu: voeu('Vœu de Fer'), treeNodes: ['racine', noeud('Élu du Ciel')] }
})

When('le vœu {string} est choisi', async function (nom) {
  await this.page.locator('.section-voeux summary').click()
  await this.page.locator('.biome-option', { hasText: nom }).click()
})

Then('le vœu n\'empêche pas encore de lancer {string}', async function (nom) {
  assert.ok(await bouton(this, nom).isEnabled())
})

Then('le vœu interdit de lancer {string}', async function (nom) {
  await attendre(this, async () => (await this.page.locator('.modal').count()) === 0 && bouton(this, nom).isDisabled(),
    'la compétence reste lançable')
})

Then('le vœu ne laisse que l\'emplacement {string}', async function (emplacement) {
  const lignes = this.page.locator('.relic-line')
  await attendre(this, async () => (await lignes.count()) === 1, 'plusieurs emplacements restent affichés')
  assert.equal((await this.page.locator('.relic-line-slot').textContent()).trim().replace(/^\P{L}+/u, ''), emplacement)
})

Then('le vœu {string} donne en permanence dégâts ×{nombre}, or ×{nombre}, {int} points de critique et {int} % d\'armure ignorée',
  function (nom, degats, or, critique, armure) {
    const fx = passiveEffects(voeuEffects(voeu(nom)).passiveActivePct / 100)
    const milliemes = (n) => Math.round(n * 1000) / 1000
    assert.deepEqual([milliemes(fx.dmgMult), milliemes(fx.goldMult), fx.critBonus, fx.armorCut * 100], [degats, or, critique, armure])
  })

Then('le vœu {string} avec {string} multiplie les dégâts par {nombre}', function (nom, foudre, degats) {
  const { activesUnlocked } = treeEffects([noeud(foudre)])
  const fx = passiveEffects(voeuEffects(voeu(nom)).passiveActivePct / 100, activesUnlocked)
  assert.equal(Math.round(fx.dmgMult * 10000) / 10000, degats)
})

Given('le vœu de Silence est en cours devant le boss de la zone {int}', function (zone) {
  const { boss, waves } = zoneAt(zone)
  this.partie = {
    voeu: voeu('Vœu de Silence'), treeNodes: ['racine', noeud('Croisade Sanglante')],
    currentZone: zone, zonesUnlocked: zone, wave: waves, enemyName: boss.name, enemyHp: boss.hpMax,
  }
})

Then('le vœu ne laisse au boss que {int} % d\'armure', async function (armure) {
  assert.equal((await this.page.locator('.enemy-armor').textContent()).trim(), `🛡️ ${armure}\u202f%`)
})

Then('le vœu explique la fermeture de {int} emplacements', async function (nombre) {
  const fermes = await this.page.locator('.relic-closed').allTextContents()
  assert.equal(fermes.filter(t => t.includes('Vœu de Fer')).length, nombre)
})

Then('le vœu {string} est nommé près de la zone', async function (nom) {
  await attendre(this, async () => (await this.page.locator('.puce-voeu', { hasText: nom }).count()) === 1,
    `« ${nom} » n'est pas nommé`)
})

Given('le vœu {string} est tenu par une armée', function (nom) {
  const branche = VOEUX[voeu(nom)].branch
  this.partie = {
    counts: { paysan: 30 }, voeu: voeu(nom),
    treeNodes: ['racine', ...TREE.filter(n => n.id.startsWith(`${branche}-`)).map(n => n.id)],
  }
})

Then('le vœu rend le bouton {string} muet, et le bouton l\'écrit', async function (nom) {
  const bouton = this.page.locator('.active-btn', { hasText: nom })
  assert.ok(await bouton.isDisabled())
  assert.match(await bouton.innerText(), /muet/i)
})
