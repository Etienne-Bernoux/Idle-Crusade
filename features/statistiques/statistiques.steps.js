import { Given, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { attendre } from '../_commun/navigateur.js'
import { ARMY_FACTORS, damageChain, factorList, product } from '../../src/lib/factors.js'

function calcul(monde) {
  const { degats, armure, bonus } = monde.statistiques
  const chaine = factorList(ARMY_FACTORS, bonus)
  const args = { troopDps: { paysan: degats }, armorPct: armure, critChancePct: 0, globalMult: product(chaine) }
  return damageChain(args, chaine)
}

Given('les statistiques d\'une armée de {int} dégâts, sans coup critique', function (degats) {
  this.statistiques = { degats, armure: 0, bonus: {} }
})

Given('les statistiques comptent le bonus {string} à {nombre}', function (id, mult) {
  this.statistiques.bonus[id] = mult
})

Given('les statistiques visent un adversaire cuirassé à {int} %', function (armure) {
  this.statistiques.armure = armure
})

Then('les statistiques listent {int} bonus', function (lignes) {
  assert.equal(calcul(this).steps.length, lignes)
})

Then('les statistiques arrivent à {int} dégâts', function (total) {
  assert.equal(calcul(this).total, total)
})

Given('les statistiques d\'une partie à {int} paysans', function (paysan) {
  this.partie = { counts: { paysan, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }, currentZone: 5, zonesUnlocked: 5, zonesCleared: 4 }
})

Then('les statistiques annoncent les mêmes dégâts que le champ de bataille', async function () {
  const chiffre = async (selecteur) => (await this.page.locator(selecteur).innerText()).replace(/[^\d,]/g, '')
  await attendre(this, async () => (await chiffre('[data-stats="dps"]')) === (await chiffre('.dps-value')), 'les deux chiffres diffèrent')
})

Then('les statistiques se ferment avec la touche Échap', async function () {
  await this.page.keyboard.press('Escape')
  await attendre(this, async () => (await this.page.locator('.stats-modal').count()) === 0, 'la fenêtre est restée ouverte')
})
