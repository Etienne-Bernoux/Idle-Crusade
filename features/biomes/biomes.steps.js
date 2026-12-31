import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { BIOMES, biomeEffects, isBiomeUnlocked, nextBiome, resolveBiome, biomeById, buyBiome } from '../../src/lib/biomes.js'
import { TELEGRAPH_TICKS, bossDebuffs, annonceGelee } from '../../src/lib/boss.js'
import { zoneAt, TROOPS } from '../../src/lib/content.js'
import { activeTimings, ACTIVES } from '../../src/lib/actives.js'
import { plannedPurchase } from '../../src/lib/economy.js'
import { rarityWeights } from '../../src/lib/prestige.js'
import { attendre, ouvrirLeSac, ouvrirOnglet } from '../_commun/navigateur.js'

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
    troopCostMult: 1, warCryDurMult: 1, warCryCdMult: 1, gloireMult: 1, jugement: null,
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

Then('le biome des Cieux, payé avec {int} points, en laisse {int}', function (points, reste) {
  assert.deepEqual(buyBiome([], 'cieux', points), { owned: ['cieux'], points: reste })
})

Then('le biome des Cieux est refusé avec {int} points', function (points) {
  assert.equal(buyBiome([], 'cieux', points), null)
})

Then('le biome des Cieux ne se rachète pas', function () {
  assert.equal(buyBiome(['cieux'], 'cieux', 10000), null)
})

Then('le biome des Cieux reste fermé avec un record en zone {int}', function (record) {
  assert.ok(!isBiomeUnlocked('cieux', record))
})

Then('le biome des Cieux, une fois acheté, est ouvert avec un record en zone {int}', function (record) {
  assert.ok(isBiomeUnlocked('cieux', record, ['cieux']))
})

Then('le biome des Cieux laisse {nombre} secondes pour parer un ennemi ordinaire, contre {nombre} face à un boss', function (ennemi, boss) {
  const { jugement } = biomeEffects('cieux')
  assert.deepEqual([jugement.ticks * 800 / 1000, TELEGRAPH_TICKS * 800 / 1000], [ennemi, boss])
})

Then('le biome des Cieux ne retire que la moitié d\'une pénalité de boss à l\'attaque ratée d\'un ennemi ordinaire', function () {
  const { malusWeight } = biomeEffects('cieux').jugement
  assert.equal(bossDebuffs(['rapine']).goldMult, 0.5)
  assert.equal(bossDebuffs(['rapine'], malusWeight).goldMult, 0.75)
})

Then('le biome des Cieux suspend les annonces tant que l\'écran n\'est pas regardé', function () {
  const { jugement } = biomeEffects('cieux')
  for (const isBoss of [true, false]) {
    assert.ok(annonceGelee({ jugement, isBoss, regarde: false, occupe: false }))
  }
})

Given('le biome des Cieux encore à acheter, avec {int} points de Légende', function (points) {
  this.partie = {
    currentZone: 6, zonesUnlocked: 6, zonesCleared: 5, wavesCleared: 70, deepestEver: 20,
    legendeDeepest: 14, legendeCount: 1, legendePoints: points,
  }
})

Given('le biome des Cieux est en cours, face à un ennemi ordinaire', function () {
  this.partie = {
    biome: 'cieux', legendBiomes: ['cieux'], deepestEver: 20, currentZone: 1, zonesUnlocked: 5, wave: 1,
    counts: { paysan: 20 },
  }
})

When('le biome des Cieux est acheté', async function () {
  await ouvrirOnglet(this, 'Troupes')
  await this.page.locator('.biome-cieux .acheter').click()
  await this.page.locator('.biome-cieux .confirmer').click()
})

Then('le biome des Cieux est marqué acquis', async function () {
  const bouton = this.page.locator('.biome-cieux button')
  await attendre(this, async () => (await bouton.textContent()).includes('Débloqué'), 'les Cieux ne sont pas acquis')
})

Then('le biome fait annoncer une attaque à l\'ennemi, sans parler de boss', async function () {
  const annonce = this.page.locator('.telegraph-tell')
  await attendre(this, async () => (await annonce.count()) > 0, 'aucune annonce')
  assert.ok(!(await annonce.textContent()).includes('boss'))
})

async function ouvrirSection(monde) {
  const section = monde.page.locator('.section-biomes')
  if (!(await section.evaluate(d => d.open))) await section.locator('summary').click()
}
