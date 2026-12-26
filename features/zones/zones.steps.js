import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { zoneAt } from '../../src/lib/content.js'
import { TELEGRAPHS, TELEGRAPH_THRESHOLDS, isCountered, bossDebuffs, telegraphsFor } from '../../src/lib/boss.js'
import { ACTIVE_IDS, activeById } from '../../src/lib/actives.js'
import { ENEMY_TYPES, computeHit } from '../../src/lib/combat.js'
import { attendre } from '../_commun/navigateur.js'

const BATTEMENT = 800

const annonce = (nom) => Object.values(TELEGRAPHS).find(a => a.name === nom)
const competence = (nom) => ACTIVE_IDS.find(id => activeById(id).name === nom)
const active = (nom) => ({ [competence(nom)]: { active: true } })

function encaisse(manquees, args) {
  const malus = bossDebuffs(manquees)
  return computeHit({
    ...args,
    armorPct: (args.armorPct ?? 0) + malus.armorPts,
    globalMult: malus.dmgTakenMult,
    critMultFactor: malus.critMult,
  }).damage
}

const partieAuBoss = (zone) => ({
  currentZone: zone, zonesUnlocked: zone, zonesCleared: zone - 1, deepestEver: zone - 1, gold: 0, counts: {},
})

Then('les vagues de la zone {int}, {string}, sont au nombre de {int}', function (numero, nom, vagues) {
  const zone = zoneAt(numero)
  assert.deepEqual([zone.name, zone.waves], [nom, vagues])
})

Then('le boss de la zone {int} est {string}, de type {string}', function (numero, nom, type) {
  const { boss } = zoneAt(numero)
  assert.deepEqual([boss.name, ENEMY_TYPES[boss.type].name], [nom, type])
})

Then('les vagues de la zone {int} alignent {string}', function (numero, habitants) {
  assert.equal(zoneAt(numero).mobs.map(m => m.name).join(', '), habitants)
})

Then('le boss de la zone {int} a {nombre} points de vie, lâche {nombre} or et porte {int} % d\'armure',
  function (numero, vie, or, armure) {
    const { boss } = zoneAt(numero)
    assert.deepEqual([boss.hpMax, boss.gold, boss.armor], [vie, or, armure])
  })

Then('les vagues de la zone {int} portent {int} % d\'armure', function (numero, armure) {
  assert.deepEqual([...new Set(zoneAt(numero).mobs.map(m => m.armor))], [armure])
})

Then('en profondeur, la zone {int} s\'appelle {string}', function (numero, nom) {
  assert.equal(zoneAt(numero).name, nom)
})

Then('en profondeur, le boss de la zone {int} a {nombre} points de vie et lâche {nombre} or', function (numero, vie, or) {
  const { boss } = zoneAt(numero)
  assert.deepEqual([boss.hpMax, boss.gold], [vie, or])
})

Then('en profondeur, la zone {int} garde les vagues, l\'armure et les habitants de la zone {int}', function (loin, pres) {
  const traits = (numero) => {
    const zone = zoneAt(numero)
    return [zone.waves, zone.boss.armor, zone.boss.name, zone.mobs.map(m => [m.name, m.armor])]
  }
  assert.deepEqual(traits(loin), traits(pres))
})

Then('l\'annonce {string} prévient {string}', function (nom, message) {
  assert.equal(annonce(nom).tell, message)
})

Then('l\'annonce {string} est parée par {string}', function (nom, parade) {
  assert.equal(isCountered(annonce(nom).id, active(parade)), true)
})

Then('l\'annonce {string} n\'est pas parée par {string}', function (nom, autre) {
  assert.equal(isCountered(annonce(nom).id, active(autre)), false)
})

When('l\'annonce {string} est manquée', function (nom) {
  this.manquees = [...(this.manquees ?? []), annonce(nom).id]
})

Then('le boss blindé à {int} % d\'armure encaisse {int} sur {int} dégâts', function (armure, attendu, brut) {
  assert.equal(encaisse(this.manquees, { heroDps: brut, armorPct: armure, rng: () => 0.999 }), attendu)
})

Then('le boss encaisse {nombre} au lieu de {nombre} sur un critique de {nombre} dégâts', function (attendu, sans, brut) {
  const args = { heroDps: brut, rng: () => 0 }
  assert.deepEqual([encaisse(this.manquees, args), encaisse([], args)], [attendu, sans])
})

Then('le boss encaisse {nombre} au lieu de {nombre} sur un critique de {nombre} dégâts à {int} points de critique',
  function (attendu, sans, brut, points) {
    const args = { heroDps: brut, critChancePct: points, rng: () => 0 }
    assert.deepEqual([encaisse(this.manquees, args), encaisse([], args)], [attendu, sans])
  })

Then('le boss ne lâche que {nombre} or sur {nombre}', function (reste, plein) {
  assert.equal(plein * bossDebuffs(this.manquees).goldMult, reste)
})

Then('le boss de la zone {int}, avec la zone {int} ouverte, annonce {string}', function (zone, ouverte, noms) {
  const lues = telegraphsFor(zone, ouverte).map(id => TELEGRAPHS[id].name)
  assert.equal(lues.join(', '), noms)
  assert.ok(lues.length <= TELEGRAPH_THRESHOLDS.length)
})

Given('le boss de la zone {int} attend derrière la vague {int}', function (zone, vague) {
  const { name } = zoneAt(zone).mobs[0]
  this.partie = { ...partieAuBoss(zone), wave: vague, mobIdx: 0, enemyName: name, enemyHp: 1 }
})

Given('le boss de la zone {int} n\'a plus que {int} point de vie', function (zone, vie) {
  const { boss, waves } = zoneAt(zone)
  this.partie = { ...partieAuBoss(zone), wave: waves, enemyName: boss.name, enemyHp: vie }
})

Given('le boss de la zone {int} a {int} points de vie, annonces déjà passées : {int}', function (zone, vie, passees) {
  const { boss, waves } = zoneAt(zone)
  this.partie = {
    ...partieAuBoss(zone),
    zonesUnlocked: 4,
    wave: waves,
    enemyName: boss.name,
    enemyHp: vie,
    bossFired: Array.from({ length: passees }, (_, i) => i),
    bossMissed: [],
  }
})

Given('le boss attend que le temps reprenne', async function () {
  await this.page.clock.install()
  await this.page.clock.pauseAt(Date.now() + 60000)
  await this.page.reload()
  await this.page.waitForSelector('.game')
  await this.page.clock.runFor(BATTEMENT / 2)
})

When('devant le boss, {int} battement(s) passe(nt)', async function (nombre) {
  await this.page.clock.runFor(nombre * BATTEMENT)
})

When('au boss, je porte un coup', async function () {
  await this.page.locator('.enemy-sprite').click({ force: true })
})

Then('le boss affiche {string}', async function (message) {
  const lu = await this.page.locator('.telegraph-tell').allTextContents()
  assert.deepEqual(lu.map(t => t.trim()), message ? [message] : [])
})

Then('le boss a rapporté {nombre} or', async function (or) {
  const lu = async () => Number((await this.page.textContent('.resource.gold .value')).replace(/\s/g, '')) === or
  await attendre(this, lu, `l'or affiché n'est pas ${or}`)
})

Then('la zone derrière le boss est {string}', async function (nom) {
  await this.page.locator('.zone-transition').waitFor({ state: 'detached', timeout: 20000 })
  const lu = async () => (await this.page.textContent('.zone-name')).trim() === nom
    && (await this.page.locator('.zone-transition').count()) === 0
  await attendre(this, lu, `la zone affichée n'est pas « ${nom} »`)
})

Then('la faille du boss est ouverte', async function () {
  assert.equal(await this.page.locator('.breach').count(), 1)
})

Then('la faille du boss est refermée', async function () {
  assert.equal(await this.page.locator('.breach').count(), 0)
})

When('devant le boss, je lance {string}', async function (nom) {
  await this.page.locator('.active-btn', { hasText: nom }).click({ force: true })
})

Given('le boss de la zone {int} affronte {int} paysans, annonces manquées : {string}', function (zone, paysans, manquees) {
  const { boss, waves } = zoneAt(zone)
  this.partie = {
    ...partieAuBoss(zone),
    zonesUnlocked: 4,
    counts: { paysan: paysans },
    wave: waves,
    enemyName: boss.name,
    enemyHp: boss.hpMax,
    bossFired: [0, 1, 2],
    bossMissed: manquees ? manquees.split(', ').map(nom => annonce(nom).id) : [],
  }
})

Given('{int} paysans devant le boss de la zone {int}, à {int} points de vie, annonces à venir', function (paysans, zone, vie) {
  const { boss, waves } = zoneAt(zone)
  this.partie = {
    ...partieAuBoss(zone),
    zonesUnlocked: 4,
    counts: { paysan: paysans },
    wave: waves,
    enemyName: boss.name,
    enemyHp: vie,
    bossFired: [],
    bossMissed: [],
  }
})

Then('le boss montre {int} % d\'armure', async function (armure) {
  assert.equal((await this.page.locator('.enemy-armor').textContent()).trim(), `🛡️ ${armure}\u202f%`)
})

Then('le boss subit une armée annoncée à {string}', async function (puissance) {
  assert.equal((await this.page.locator('.dps-value').textContent()).trim(), puissance)
})

Then('la faille du boss majore exactement {int} coups d\'armée', async function (attendu) {
  await this.page.evaluate(() => { Math.random = () => 0.999 })
  const vie = async () => Number((await this.page.locator('.hp-label span span').textContent()).replace(/\s/g, ''))
  const coups = []
  for (let i = 0; i < 12; i++) {
    const avant = await vie()
    await this.page.clock.runFor(BATTEMENT)
    coups.push(avant - await vie())
  }
  const majores = coups.filter(c => c === Math.max(...coups))
  assert.equal(majores.length, attendu, `coups relevés : ${coups.join(', ')}`)
})
