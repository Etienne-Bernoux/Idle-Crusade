import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { BIOMES, biomeEffects, isBiomeUnlocked, nextBiome, resolveBiome, biomeById } from '../../src/lib/biomes.js'
import { zoneAt, TROOPS } from '../../src/lib/content.js'
import { activeTimings, ACTIVES } from '../../src/lib/actives.js'
import { plannedPurchase } from '../../src/lib/economy.js'
import { rarityWeights } from '../../src/lib/prestige.js'
import { attendre, ouvrirLeSac } from '../_commun/navigateur.js'

const biome = (nom) => {
  const trouve = BIOMES.find(b => b.name === nom)
  assert.ok(trouve, `« ${nom} » est inconnu du jeu`)
  return trouve.id
}
const effets = (nom) => biomeEffects(biome(nom))

function verifierTemps(nom, competence, duree, recharge) {
  const fx = effets(nom)
  const temps = activeTimings(ACTIVES.find(a => a.name === competence).id, {
    biomeWarCryDurMult: fx.warCryDurMult,
    biomeWarCryCdMult: fx.warCryCdMult,
  })
  assert.deepEqual([temps.durationMs / 1000, temps.cooldownMs / 1000], [duree, recharge])
}

Then('le biome {string} est ouvert', function (nom) {
  assert.ok(isBiomeUnlocked(biome(nom), this.record))
})

Then('le biome {string} est fermé', function (nom) {
  assert.ok(!isBiomeUnlocked(biome(nom), this.record))
})

Then('le biome annoncé ensuite est {string} à la zone {int}', function (nom, zone) {
  const suivant = nextBiome(this.record)
  assert.deepEqual([suivant.name, suivant.unlockAtZone], [nom, zone])
})

Then('le biome suivant n\'existe plus', function () {
  assert.equal(nextBiome(this.record), null)
})

Then('le biome retenu pour {string} est {string}', function (voulu, retenu) {
  assert.equal(biomeById(resolveBiome(biome(voulu), this.record)).name, retenu)
})

Then('le biome {string} annonce {string}', function (nom, fiche) {
  assert.equal(biomeById(biome(nom)).desc, fiche)
})

Then('le biome {string} multiplie les points de vie par {nombre} et la récompense par {nombre}', function (nom, vie, recompense) {
  const { hpMult, rewardMult } = effets(nom)
  assert.deepEqual([hpMult, rewardMult], [vie, recompense])
})

Then('le biome {string} commence à {string}, gardé par {string}', function (nom, lieu, boss) {
  const zone = zoneAt(1, biome(nom))
  assert.deepEqual([zone.name, zone.boss.name], [lieu, boss])
})

Then('le biome {string} ne modifie aucune règle', function (nom) {
  assert.deepEqual(effets(nom), {
    hpMult: 1, rewardMult: 1, waveMult: 1, relicDrops: 1, goldMult: 1, qualityBonus: 0,
    troopCostMult: 1, warCryDurMult: 1, warCryCdMult: 1, gloireMult: 1,
  })
})

Then('le biome {string} porte la zone {int} à {int} vagues', function (nom, zone, vagues) {
  assert.equal(zoneAt(zone, biome(nom), effets(nom).waveMult).waves, vagues)
})

Then('le biome {string} fait tomber {int} relique(s) par boss', function (nom, reliques) {
  assert.equal(effets(nom).relicDrops, reliques)
})

Then('le biome {string} multiplie l\'or gagné par {nombre}', function (nom, mult) {
  assert.equal(effets(nom).goldMult, mult)
})

Then('le biome {string} fait passer les chances de {int}, {int} et {int} à {int}, {int} et {int} pour cent',
  function (nom, commun, rare, legendaire, communApres, rareApres, legendaireApres) {
    assert.deepEqual(rarityWeights(0), { commun, rare, legendaire })
    assert.deepEqual(rarityWeights(effets(nom).qualityBonus),
      { commun: communApres, rare: rareApres, legendaire: legendaireApres })
  })

Then('le biome {string} donne au Cri de Guerre {nombre} secondes et une recharge de {nombre} secondes',
  function (nom, duree, recharge) {
    verifierTemps(nom, 'Cri de Guerre', duree, recharge)
  })

Then('le biome {string} laisse à {string} {nombre} secondes et une recharge de {nombre} secondes',
  function (nom, competence, duree, recharge) {
    verifierTemps(nom, competence, duree, recharge)
  })

Then('le biome {string} vend le premier {troupe} {nombre} or', function (nom, troupe, prix) {
  assert.equal(plannedPurchase('x1', TROOPS[troupe].baseCost, 0, prix, effets(nom).troopCostMult).cost, prix)
})

Then('le biome {string} multiplie encore la Gloire par {nombre}', function (nom, mult) {
  assert.equal(effets(nom).gloireMult, mult)
})

Given('le biome se choisit après cinq zones vaincues', function () {
  this.partie = { currentZone: 6, zonesUnlocked: 6, zonesCleared: 5, wavesCleared: 70, deepestEver: 5 }
})

Given('le biome des Terres Maudites arrive à son premier boss', function () {
  this.partie = {
    biome: 'maudites', deepestEver: 5, wave: 15, enemyName: 'Mère des Marais', enemyHp: 1, counts: { paysan: 1 },
  }
})

When('le biome {string} est choisi', async function (nom) {
  await ouvrirSection(this)
  await this.page.locator('.biome-option', { hasText: nom }).click()
})

Then('le biome {string} reste verrouillé avec {string}', async function (nom, message) {
  await ouvrirSection(this)
  const option = this.page.locator('.biome-option', { hasText: nom })
  assert.ok(await option.isDisabled())
  assert.ok((await option.textContent()).includes(message), `« ${message} » manque`)
})

Then('le biome mène à {string}, vague {int} sur {int}', async function (lieu, vague, total) {
  const lu = async () => (await this.page.textContent('.zone-name')).trim() === lieu &&
    (await this.page.textContent('.zone-progress')).includes(`Vague ${vague} / ${total}`)
  await attendre(this, lu, `l'écran ne montre pas « ${lieu} », vague ${vague} / ${total}`)
})

Then('le biome a laissé {int} reliques à l\'inventaire', async function (nombre) {
  await ouvrirLeSac(this)
  const compter = () => this.page.$$eval('.relic-item', cartes => cartes.reduce((s, carte) =>
    s + Number(carte.querySelector('.relic-item-count')?.textContent.replace('×', '') ?? 1), 0))
  await attendre(this, async () => (await compter()) === nombre, `l'inventaire ne compte pas ${nombre} reliques`)
})

async function ouvrirSection(monde) {
  const section = monde.page.locator('.section-biomes')
  if (!(await section.evaluate(d => d.open))) await section.locator('summary').click()
}
