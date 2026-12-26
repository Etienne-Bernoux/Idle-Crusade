import { Given, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { ROLES, roleName, roleValue, roleProgress, roleLabel, techniqueLine } from '../../src/lib/roles.js'
import { compositionValue, bestNextStep } from '../../src/lib/composition.js'
import { techniquesOf, techniqueBlow, withBlow, finished } from '../../src/lib/techniques.js'
import { RANK_LEVELS, rankAt, roleUpgradeMult } from '../../src/lib/upgrades.js'
import { BASE_CRIT_CHANCE, BASE_CRIT_MULT, computeHit } from '../../src/lib/combat.js'
import { TROOPS, TROOP_ORDER, troopsWithSprites, spriteAtRank } from '../../src/lib/content.js'
import { attendre } from '../_commun/navigateur.js'

const espaces = (texte) => texte.replace(/\s+/g, ' ').trim()
const fois = (ratio) => `×${ratio.toFixed(2).replace('.', ',')}`
const apportAffiche = (troupe, effectif) => roleLabel(troupe, roleValue(troupe, effectif))

function contexte(monde) {
  const troopDps = Object.fromEntries(
    Object.entries(monde.composition).map(([id, n]) => [id, n * TROOPS[id].dps]))
  return { troopDps, armorPct: monde.armure, critChanceBase: BASE_CRIT_CHANCE, critMultBase: BASE_CRIT_MULT }
}

const conseille = (monde) => bestNextStep(monde.composition, {}, contexte(monde), monde.debloquees ?? TROOP_ORDER)

Then('le rôle du {troupe} s\'appelle {string} et promet {string}', function (troupe, nom, promesse) {
  assert.deepEqual([ROLES[troupe].name, ROLES[troupe].desc], [nom, promesse])
})

Then('le rôle du {troupe} au rang {int} s\'appelle {string} : {string}', function (troupe, rang, nom, effet) {
  assert.deepEqual([roleName(troupe, rang), techniqueLine(troupe, rang)], [nom, effet])
})

Then('le rôle du {troupe} entraîné au niveau {int} est au rang {int}', function (troupe, niveau, rang) {
  assert.equal(rankAt(niveau), rang)
})

Then('le rôle du {troupe} au rang {int} se montre sous son apparence {string}', function (troupe, rang, apparence) {
  const { spriteKey, finalSpriteKey } = TROOPS[troupe]
  const troupes = troopsWithSprites(TROOPS, { [spriteKey]: 'de base', [finalSpriteKey]: 'finale' })
  assert.equal(spriteAtRank(troupes[troupe], rang), apparence)
})

Given('le rôle du {troupe} au rang {int}', function (troupe, rang) {
  this.techniques = techniquesOf({ [troupe]: 1 }, { [troupe]: rang ? RANK_LEVELS[rang - 1] : 0 })
  this.multDuRole = roleUpgradeMult({ [troupe]: rang ? RANK_LEVELS[rang - 1] : 0 }, troupe)
  this.troupeDuRole = troupe
})

Then('le rôle apporte {nombre} avec {int} recrues', function (apport, effectif) {
  assert.equal(roleValue(this.troupeDuRole, effectif, this.multDuRole), apport)
})

function coups(monde, { nombre, boss = false, armure = 0 }) {
  return Array.from({ length: nombre }, (_, i) => {
    const geste = techniqueBlow(monde.techniques, { beat: i + 1, strikes: i, isBoss: boss, armorPct: armure })
    const args = { heroDps: 100 * geste.mult, critChancePct: 0, critMult: 3, armorPct: armure }
    return computeHit(withBlow(args, geste))
  })
}

Then('le rôle rend critiques {int} coups sur {int}', function (critiques, nombre) {
  assert.equal(coups(this, { nombre }).filter(c => c.crit).length, critiques)
})

Then('le rôle porte {int} coups de 100 dégâts à {nombre} dégâts en tout', function (nombre, total) {
  assert.equal(coups(this, { nombre }).reduce((somme, c) => somme + c.damage, 0), total)
})

Then('le rôle porte {int} coups de 100 dégâts à {nombre} dégâts en tout contre un boss', function (nombre, total) {
  assert.equal(coups(this, { nombre, boss: true }).reduce((somme, c) => somme + c.damage, 0), total)
})

Then('le rôle laisse passer entiers les {int} premiers coups contre {int} % d\'armure', function (entiers, armure) {
  const infliges = coups(this, { nombre: entiers + 1, armure }).map(c => c.damage)
  assert.deepEqual(infliges.map(d => d === 100), [...Array(entiers).fill(true), false])
})

Then('le rôle achève un ennemi à {int} % de vie mais pas à {int} %', function (mort, vivant) {
  assert.deepEqual([finished(this.techniques, mort, 100), finished(this.techniques, vivant, 100)], [true, false])
})

Then('le rôle du {troupe} affiche {string} avec {int} recrues', function (troupe, apport, effectif) {
  assert.equal(apportAffiche(troupe, effectif), apport)
})

Then('le rôle du {troupe} vaut {nombre} avec {int} recrues', function (troupe, apport, effectif) {
  assert.equal(roleValue(troupe, effectif), apport)
})

Then('le rôle du {troupe} avec {int} recrues demande encore {int} recrues', function (troupe, effectif, manquant) {
  assert.equal(roleProgress(troupe, effectif).missing, manquant)
})

Then('le rôle du {troupe} avec {int} recrues n\'a plus rien à gagner', function (troupe, effectif) {
  assert.equal(roleProgress(troupe, effectif).next, null)
})

Given('une composition de {int} {troupe} face à {int} % d\'armure', function (effectif, troupe, armure) {
  this.composition = { [troupe]: effectif }
  this.armure = armure
})

Given('la composition compte aussi {int} {troupe}', function (effectif, troupe) {
  this.composition = { ...this.composition, [troupe]: effectif }
})

Given('la composition a débloqué les {troupe} et les {troupe}', function (premiere, seconde) {
  this.debloquees = [premiere, seconde]
})

Given('la composition a débloqué les {troupe} seulement', function (troupe) {
  this.debloquees = [troupe]
})

Then('la composition vaut {string}', function (valeur) {
  assert.equal(fois(compositionValue(this.composition, {}, contexte(this)).ratio), valeur)
})

Then('le rôle du {troupe} rapporte {string}', function (troupe, gain) {
  assert.equal(fois(compositionValue(this.composition, {}, contexte(this)).per[troupe].gain), gain)
})

Then('la composition conseille encore {int} recrues de {troupe} pour atteindre {string}', function (manquant, troupe, valeur) {
  const avis = conseille(this)
  assert.deepEqual([avis?.tier, avis?.missing, avis && fois(avis.ratio)], [troupe, manquant, valeur])
})

Then('la composition ne conseille rien', function () {
  assert.equal(conseille(this), null)
})

Given('une composition à l\'écran de {int} soldats', function (soldats) {
  this.partie = { counts: { paysan: 0, soldat: soldats, chevalier: 0, champion: 0, paladin: 0 }, currentZone: 2, zonesUnlocked: 2 }
})

async function panneauAffiche(monde, selecteur, attendu) {
  const lire = async () => espaces(await monde.page.locator(selecteur).textContent())
  await attendre(monde, async () => (await lire()).includes(attendu), `le panneau n'affiche pas « ${attendu} »`)
}

Then('la composition affiche {string}', async function (valeur) {
  await panneauAffiche(this, '.compo-ratio', valeur)
})

Then('la composition recommande {string}', async function (texte) {
  await panneauAffiche(this, '.compo-advice', texte)
})
