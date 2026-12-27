import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cumulRangement, belleFusion, phraseFusions, phraseFontes, lignesRangement } from './rangement.js'
import { rangeInventory } from './reliques.js'

const copies = (nombre, rarity, defId = 'oriflamme', from = 0) =>
  Array.from({ length: nombre }, (_, i) => ({ uid: from + i, defId, rarity, level: 0 }))

test('un rangement sans fusion ni fonte ne laisse rien à annoncer', () => {
  assert.equal(cumulRangement(null, rangeInventory([], copies(1, 'commun'), 30, 9)), null)
  assert.equal(cumulRangement(null, null), null)
})

test('deux rapports se cumulent, or compris', () => {
  const a = { fusions: [], melted: [{ defId: 'oriflamme', rarity: 'commun', relics: copies(2, 'commun') }], or: 10 }
  const b = { fusions: [], melted: [{ defId: 'oriflamme', rarity: 'commun', relics: copies(1, 'commun') }], or: 5 }
  const total = cumulRangement(a, b)
  assert.equal(total.or, 15)
  assert.equal(phraseFontes(total.melted, total.or), 'Fondue : Oriflamme Commun ×3 (+15 or)')
})

test('une cascade se lit de la rareté de départ à la rareté d arrivée', () => {
  const range = rangeInventory([...copies(2, 'rare'), ...copies(3, 'commun', 'oriflamme', 10)], [], 30, 100)
  assert.deepEqual(belleFusion(range.fusions), { defId: 'oriflamme', from: 'commun', rarity: 'legendaire', others: 0 })
})

test('plusieurs fusions montrent la plus belle et comptent les autres', () => {
  const range = rangeInventory([...copies(3, 'commun', 'lame_rouillee'), ...copies(3, 'rare', 'oriflamme', 10)], [], 30, 100)
  assert.equal(phraseFusions(range.fusions), 'Oriflamme : Rare → Légendaire, et 1 autre fusion')
})

test('les fontes sont toutes nommées', () => {
  const melted = [
    { defId: 'oriflamme', rarity: 'commun', relics: copies(1, 'commun') },
    { defId: 'lame_rouillee', rarity: 'rare', relics: copies(1, 'rare', 'lame_rouillee') },
  ]
  const lignes = lignesRangement({ fusions: [], melted, or: 0 })
  assert.equal(lignes.length, 1)
  assert.match(lignes[0], /Fondues : Oriflamme Commun, Lame Rouillée Rare$/)
})

test('une relique forgée fondue est nommée avec son niveau', () => {
  const forgee = { ...copies(1, 'commun')[0], level: 3 }
  const melted = [{ defId: 'oriflamme', rarity: 'commun', relics: [forgee, ...copies(2, 'commun', 'oriflamme', 1)] }]
  assert.equal(phraseFontes(melted), 'Fondues : Oriflamme Commun +3, Oriflamme Commun ×2')
})
