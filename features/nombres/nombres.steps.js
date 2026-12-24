import { Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { formatNumber, formatMult } from '../../src/lib/format.js'

const espaces = (texte) => texte.replace(/\s/g, ' ')

Then('le nombre {nombre} s\'écrit {string}', function (valeur, affichage) {
  assert.equal(espaces(formatNumber(valeur)), affichage)
})

Then('le multiplicateur {nombre} s\'écrit {string}', function (valeur, affichage) {
  assert.equal(`×${espaces(formatMult(valeur))}`, affichage)
})
