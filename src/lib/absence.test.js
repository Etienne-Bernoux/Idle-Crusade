import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resumeAbsence, phraseAbsence, ABSENCE_MIN_MS } from './absence.js'

const depart = { at: 1000, or: 100, ennemis: 5, zones: 1 }

test('une absence d au moins une minute se résume par ce qu elle a rapporté', () => {
  const retour = { at: 1000 + ABSENCE_MIN_MS, or: 350, ennemis: 17, zones: 3 }
  assert.deepEqual(resumeAbsence(depart, retour), { or: 250, ennemis: 12, zones: 2 })
})

test('une absence plus courte, ou qui n a rien rapporté, ne dit rien', () => {
  assert.equal(resumeAbsence(depart, { at: 1000 + ABSENCE_MIN_MS - 1, or: 350, ennemis: 17, zones: 3 }), null)
  assert.equal(resumeAbsence(depart, { ...depart, at: 1000 + ABSENCE_MIN_MS }), null)
  assert.equal(resumeAbsence(null, depart), null)
})

test('la phrase accorde les nombres et tait les zones absentes', () => {
  assert.equal(phraseAbsence({ or: 12, ennemis: 1, zones: 0 }), '+12 or, 1 ennemi vaincu')
  assert.equal(phraseAbsence({ or: 2000000, ennemis: 3, zones: 2 }), '+2,0 M or, 3 ennemis vaincus, 2 zones conquises')
})

test('le résumé d absence dit les fusions et nomme les fondues', () => {
  const rangement = {
    fusions: [{ defId: 'oriflamme', from: 'commun', relic: { rarity: 'rare' } }],
    melted: [{ defId: 'lame_rouillee', rarity: 'commun', relics: [{}] }],
    or: 40,
  }
  assert.match(phraseAbsence({ or: 100, ennemis: 2, zones: 0, rangement }),
    /2 ennemis vaincus · ⚗️ Oriflamme : Commun → Rare · 🔥 Fondue : Lame Rouillée Commun \(\+40 or\)$/)
})
