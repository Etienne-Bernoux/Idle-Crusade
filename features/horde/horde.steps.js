import { Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { hordeEnemy, hordeSize, sanitizeHorde } from '../../src/lib/horde.js'
import { parseSave, serialize } from '../../src/lib/save.js'

Then('la Horde réunit {int} vagues après {int} Légende, un coup de {int} sur {int} PV, à la vague {int} sur {int}', function (reunies, legendeCount, damage, hpMax, wave, waves) {
  assert.equal(hordeSize({ legendeCount, damage, hpMax, wave, waves }), reunies)
})

Then('la Horde de 3 vagues de {int}, {int} et {int} PV pour {int}, {int} et {int} or a {int} PV et vaut {int} or', function (a, b, c, x, y, z, pv, or) {
  const foe = hordeEnemy([{ hpMax: a, gold: x }, { hpMax: b, gold: y }, { hpMax: c, gold: z }])
  assert.equal(foe.hpMax, pv)
  assert.equal(foe.gold, or)
})

Then('la Horde de 3 vagues pour {int}, {int} et {int} or, dont la deuxième dorée payant {int} fois, vaut {int} or', function (x, y, z, fois, or) {
  assert.equal(hordeEnemy([{ hpMax: 1, gold: x }, { hpMax: 1, gold: y }, { hpMax: 1, gold: z }], [1], fois).gold, or)
})

Then('la Horde de {int} vagues se retrouve après sauvegarde', function (vagues) {
  const relue = parseSave(JSON.stringify(serialize({ horde: { vagues, dorees: [] } })))
  assert.equal(sanitizeHorde(relue.horde)?.vagues, vagues)
})
