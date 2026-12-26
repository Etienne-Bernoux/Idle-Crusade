import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deviceSound, exportSave, parseImport, serialize, summaryText, describeSave } from './save.js'

let lancements = 0

async function lancer(contenu = {}) {
  const store = new Map(Object.entries(contenu))
  globalThis.localStorage = {
    getItem: k => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k),
  }
  return { store, save: await import(`./save.js?appareil=${++lancements}`) }
}

const partie = (o) => JSON.stringify({ version: 5, gold: 1, ...o })
const code = (data) => `IDLECRUSADE1:${Buffer.from(JSON.stringify(data)).toString('base64')}`
const ILLISIBLE = 'Code illisible — il a sans doute été tronqué à la copie.'

test('le résumé d une partie dit ce que compte chaque nombre', () => {
  assert.equal(summaryText(describeSave({ currentZone: 3, achievements: ['a', 'b'] })), 'Zone 3 · 0 Croisade · 2 succès')
  assert.equal(summaryText(describeSave({ currentZone: 9, prestigeCount: 2 })), 'Zone 9 · 2 Croisades · 0 succès')
  assert.equal(summaryText(null), 'Nouvelle partie')
})

test('effacer une autre partie ne touche ni à la partie en cours ni à son enregistrement', async () => {
  const { store, save } = await lancer({ 'croisade.save': partie(), 'croisade.save.2': partie() })
  assert.equal(save.eraseSlot(2), true)
  assert.equal(store.has('croisade.save.2'), false)
  assert.equal(store.has('croisade.save'), true)
  save.saveNow({ gold: 77 })
  assert.equal(JSON.parse(store.get('croisade.save')).gold, 77)
})

test('effacer la partie en cours empêche le jeu de la réécrire avant de redémarrer', async () => {
  const { store, save } = await lancer({ 'croisade.save': partie({ gold: 500 }) })
  save.eraseSlot(1)
  save.saveNow({ gold: 500 })
  assert.equal(store.has('croisade.save'), false)
})

test('le réglage du son appartient à l appareil, pas à la partie', async () => {
  const { save } = await lancer({ 'croisade.save': partie(), 'croisade.slot': '1' })
  save.saveSound({ soundOn: false, volume: 0.3 })
  assert.deepEqual(save.loadSound(), { soundOn: false, volume: 0.3 })
  const deux = await lancer({ 'croisade.slot': '2', 'croisade.son': JSON.stringify({ soundOn: false, volume: 0.3 }) })
  assert.deepEqual(deux.save.loadSound(), { soundOn: false, volume: 0.3 })
  assert.equal('soundOn' in serialize({ soundOn: false }), false)
  assert.equal('volume' in serialize({ volume: 0.2 }), false)
})

test('la reprise du réglage des anciennes sauvegardes suit la partie en cours', async () => {
  const { store, save } = await lancer({
    'croisade.slot': '2',
    'croisade.save': partie({ soundOn: true, volume: 1, savedAt: 900 }),
    'croisade.save.2': partie({ soundOn: false, volume: 0.2, savedAt: 100 }),
  })
  assert.deepEqual(save.loadSound(), { soundOn: false, volume: 0.2 })
  assert.deepEqual(JSON.parse(store.get('croisade.son')), { soundOn: false, volume: 0.2 })
})

test('sans sauvegarde dans la partie en cours, la plus récente donne le réglage', () => {
  const recent = { soundOn: false, volume: 0.4, savedAt: 900 }
  assert.deepEqual(deviceSound(null, null, [{ soundOn: true, savedAt: 100 }, recent]), { soundOn: false, volume: 0.4 })
  assert.deepEqual(deviceSound(null, null, []), { soundOn: true, volume: 0.5 })
})

test('un code aux types faux est refusé au lieu d être chargé', () => {
  for (const data of [
    { gold: 'abc', inventory: 5, currentZone: 2 },
    { gold: 'abc' },
    { gold: 1, inventory: 5 },
    { gold: 1, inventory: [5] },
    { currentZone: '2' },
    { counts: [1, 2] },
    { counts: { paysan: 'dix' } },
    { gold: 1, equipped: 'rien' },
    { gold: 1, achievements: {} },
    { gold: 1, treeNodes: 'racine' },
  ]) {
    assert.deepEqual(parseImport(code(data)), { ok: false, reason: ILLISIBLE }, JSON.stringify(data))
  }
})

test('un code produit par le jeu reste accepté, champs vides compris', () => {
  assert.equal(parseImport(exportSave({})).ok, true)
  assert.equal(parseImport(exportSave({
    gold: 4.7e31, counts: { paysan: 3 }, inventory: [{ uid: 1, defId: 'x', rarity: 'commun', level: 0 }],
    equipped: { arme: null }, bossFired: [0], elan: { ticks: 2 }, voeu: null,
  })).ok, true)
})
