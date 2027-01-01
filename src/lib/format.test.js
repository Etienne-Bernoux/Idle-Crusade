import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatNumber, formatMult, formatExact, formatBonus } from './format.js'
import { unitCost } from './economy.js'
import { formatFine, pct, seconds } from './format.js'

test('formatNumber groupe les milliers sous un million et arrondit vers le bas', () => {
  // Le séparateur de fr-FR est U+202F (espace insécable étroit), pas un espace
  // ASCII — l'écrire en clair dans le test le rendrait faussement rouge.
  const NBSP = '\u202f'
  assert.equal(formatNumber(7), '7')
  assert.equal(formatNumber(1247.83), `1${NBSP}247`)
  assert.equal(formatNumber(999999), `999${NBSP}999`)
})

test('formatNumber abrège au-delà du million (zones sans fin)', () => {
  assert.equal(formatNumber(1e6), '1,0 M')
  assert.equal(formatNumber(1.8e6), '1,8 M')
  assert.equal(formatNumber(1.26e7), '12,6 M')
  assert.equal(formatNumber(3.5e8), '350 M')
  assert.equal(formatNumber(2.28e11), '228 Md')
  assert.equal(formatNumber(4.11e15), '4,1 P')
})

test('formatNumber passe à l unité suivante plutôt que d arrondir à 1000', () => {
  assert.equal(formatNumber(999.95e6), '1,0 Md')
  assert.equal(formatNumber(999.4e6), '999 M')
  assert.equal(formatNumber(999.6e24), '1,0\u202fe27')
})

test('formatExact et formatBonus gardent les décimales qui portent le gain', () => {
  assert.equal(formatExact(0.25), '0,25')
  assert.equal(formatExact(2), '2')
  assert.equal(formatBonus(1.002), '1,002')
  assert.equal(formatBonus(1), '1')
  assert.equal(formatBonus(12.4), '12')
})

test('formatNumber passe en exponentielle quand les suffixes sont épuisés', () => {
  assert.equal(formatNumber(1.2e30), '1,2\u202fe30')
  assert.equal(formatNumber(4.7e31), '4,7\u202fe31')
  assert.equal(formatNumber(5e45), '5,0\u202fe45')
})

test('formatNumber reste lisible sur toute la trajectoire d un run très long', () => {
  // Garde-fou anti « pavé de chiffres » : aucune valeur affichée ne doit dépasser
  // une douzaine de caractères, quelle que soit la profondeur atteinte.
  for (let cycle = 1; cycle <= 30; cycle++) {
    const hp = 700 * Math.pow(7.1, 5 * (cycle - 1))
    const out = formatNumber(hp)
    assert.ok(out.length <= 12, `cycle ${cycle} : « ${out} » (${out.length} caractères)`)
  }
})

test('formatMult garde une décimale pour les petits multiplicateurs', () => {
  // formatNumber arrondirait ×1,69 en « ×1 » : le joueur ne verrait pas son achat.
  assert.equal(formatMult(1.69), '1,7')
  assert.equal(formatMult(2.6), '2,6')
  assert.equal(formatMult(2), '2')
  assert.equal(formatMult(1), '1')
})

test('formatMult repasse à l entier au-delà de 10', () => {
  assert.equal(formatMult(12.4), '12')
  assert.equal(formatMult(159.7), '159')
})

test('un prix qui dépasse les flottants s affiche ∞ et pas NaN', () => {
  assert.equal(formatNumber(unitCost(10, 5063)), '∞')
})

test('a Panthéon multiplier keeps two decimals under 10 and one above', () => {
  assert.equal(formatFine(1.25), '1,25')
  assert.equal(formatFine(1.25 ** 2), '1,56')
  assert.equal(formatFine(1.25 ** 11), '11,6')
  assert.equal(formatFine(20), '20,0')
  assert.equal(formatFine(1), '1')
})

test('percents and seconds carry a thin non-breaking space', () => {
  assert.equal(pct(25), '25\u202f%')
  assert.equal(seconds(3200), '3,2\u202fs')
})

test('formatNumber stays readable at the ceiling and on broken values', () => {
  assert.equal(formatNumber(Number.MAX_VALUE), '1,8\u202fe308')
  assert.equal(formatNumber(1e300), '1,0\u202fe300')
  assert.equal(formatNumber(NaN), '0')
  assert.equal(formatNumber(-Infinity), '-∞')
})
