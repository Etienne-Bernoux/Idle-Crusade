import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import {
  RELIQUES, RARITIES, RELIQUE_SLOTS, rollRelique, reliqueEffect, equipRelique, meltValue, rangeInventory, countSortes, meltGold,
  RELIC_LEVEL_LIMIT, forgeProgress, reliquesWithSprites, RELIC_TIER_LEVELS, EFFECT_LABELS, levelMult, maxForgeLevel, nextForgeCap, forgeCost, forgeRelique, forgeReliqueMax,
  applyRelicMult, effectLabel, relicDamageMult, warCryDurationMult, sumEffects, WARCRY_DURATION_MAX, NICHE_LABELS,
  sacrificeCandidates, sacrificeRelique, stackInventory, nextRarity, fusableGroups, fuseRelique,
  fusionsMythiques, forgerMythique, WORN_DROP_SHARE,
} from './reliques.js'
import { TRESOR_DU_TOUR } from './regles.js'
import { rarityWeights } from './prestige.js'
import { ENEMY_TYPES } from './combat.js'
import { parseSave, serialize } from './save.js'

const emptyEquipped = () => ({ arme: null, armure: null, banniere: null, amulette: null })

// rng déterministe : renvoie successivement les valeurs fournies.
function seqRng(values) {
  let i = 0
  return () => values[i++ % values.length]
}

test('rollRelique renvoie toujours un defId connu et une rareté connue', () => {
  for (let i = 0; i < 200; i++) {
    const { defId, rarity } = rollRelique()
    assert.ok(RELIQUES[defId], `defId inconnu: ${defId}`)
    assert.ok(RARITIES[rarity], `rareté inconnue: ${rarity}`)
  }
})

test('rollRelique : rng proche de 0 → première def + commun', () => {
  const { defId, rarity } = rollRelique(seqRng([0, 0]))
  assert.equal(defId, Object.keys(RELIQUES)[0])
  assert.equal(rarity, 'commun')
})

test('rollRelique : 2e tirage juste sous le seuil commun reste commun', () => {
  // total des poids = 100 ; commun = 70. roll = 0.69*100 = 69 < 70 → commun.
  const { rarity } = rollRelique(seqRng([0, 0.69]))
  assert.equal(rarity, 'commun')
})

test('rollRelique : 2e tirage au-delà du seuil commun → rare', () => {
  // roll = 0.80*100 = 80 ; 80-70=10 >=0 (pas commun), 10-25<0 → rare.
  const { rarity } = rollRelique(seqRng([0, 0.80]))
  assert.equal(rarity, 'rare')
})

test('rollRelique : tirage tout en haut → légendaire', () => {
  // roll = 0.99*100 = 99 ; -70=29, -25=4, -5<0 → legendaire.
  const { rarity } = rollRelique(seqRng([0, 0.99]))
  assert.equal(rarity, 'legendaire')
})

test('rollRelique : poids surchargés (Fortune) → un tirage commun devient rare', () => {
  // Poids max de Fortune (40/45/15) : roll = 0.42*100 = 42 ; 42-40=2 >=0
  // (plus commun), 2-45<0 → rare. Avec les poids par défaut, 42 < 70 = commun.
  const fortune = { commun: 40, rare: 45, legendaire: 15 }
  assert.equal(rollRelique(seqRng([0, 0.42])).rarity, 'commun')
  assert.equal(rollRelique(seqRng([0, 0.42]), fortune).rarity, 'rare')
})

test('rollRelique : poids surchargés dans un autre ordre restent corrects', () => {
  // L'ordre des clés de l'override ne doit pas changer l'ordre de tirage.
  const shuffled = { legendaire: 15, commun: 40, rare: 45 }
  assert.equal(rollRelique(seqRng([0, 0.10]), shuffled).rarity, 'commun')
  assert.equal(rollRelique(seqRng([0, 0.99]), shuffled).rarity, 'legendaire')
})

test('reliqueEffect : magnitude = base * mult de la rareté', () => {
  // lame_rouillee base 5 ; rare mult 2.5 → 12.5
  assert.deepEqual(reliqueEffect('lame_rouillee', 'rare'), { type: 'dmg', pct: 12.5 })
  // banniere_loup base 8 ; legendaire mult 6 → 48
  assert.deepEqual(reliqueEffect('banniere_loup', 'legendaire'), { type: 'gold', pct: 48 })
  // commun mult 1
  assert.deepEqual(reliqueEffect('amulette_os', 'commun'), { type: 'gold', pct: 7 })
})

test('reliqueEffect : defId inconnu → null (relique fantôme filtrable)', () => {
  assert.equal(reliqueEffect('defId_supprime', 'commun'), null)
})

test('chaque def a un slot valide et un type d effet supporté', () => {
  for (const [id, def] of Object.entries(RELIQUES)) {
    assert.ok(RELIQUE_SLOTS.includes(def.slot), `slot invalide pour ${id}: ${def.slot}`)
    assert.ok(EFFECT_LABELS[def.effect.type], `type invalide pour ${id}`)
  }
})

test('equipRelique : slot vide → relique quitte l inventaire, entre dans son slot', () => {
  const r = { uid: 1, defId: 'lame_rouillee', rarity: 'commun' }   // slot arme
  const { inventory, equipped } = equipRelique([r], emptyEquipped(), r)
  assert.deepEqual(inventory, [])
  assert.equal(equipped.arme, r)
  assert.equal(equipped.armure, null)
})

test('equipRelique : slot occupé → swap, l ancienne revient en inventaire', () => {
  const old = { uid: 1, defId: 'lame_rouillee', rarity: 'commun' }   // arme
  const neu = { uid: 2, defId: 'hache_brisee', rarity: 'rare' }      // arme aussi
  const { inventory, equipped } = equipRelique([neu], { ...emptyEquipped(), arme: old }, neu)
  assert.equal(equipped.arme, neu)
  assert.deepEqual(inventory, [old])   // l'ancienne arme est de retour
})

test('equipRelique : invariant — total d instances conservé', () => {
  const a = { uid: 1, defId: 'lame_rouillee', rarity: 'commun' }
  const b = { uid: 2, defId: 'banniere_loup', rarity: 'rare' }
  const c = { uid: 3, defId: 'hache_brisee', rarity: 'commun' }   // arme, va swap a
  const start = { inventory: [b, c], equipped: { ...emptyEquipped(), arme: a } }
  const before = start.inventory.length + RELIQUE_SLOTS.filter(s => start.equipped[s]).length
  const after = equipRelique(start.inventory, start.equipped, c)
  const total = after.inventory.length + RELIQUE_SLOTS.filter(s => after.equipped[s]).length
  assert.equal(total, before)   // 3 instances avant et après
  // c est équipé, a est revenu en inventaire, aucune en double
  const uids = [...after.inventory.map(r => r.uid), ...RELIQUE_SLOTS.map(s => after.equipped[s]?.uid).filter(Boolean)]
  assert.deepEqual([...new Set(uids)].sort(), [1, 2, 3])
})

test('meltValue : croît avec la rareté, 0 si inconnue', () => {
  assert.ok(meltValue('commun') < meltValue('rare'))
  assert.ok(meltValue('rare') < meltValue('legendaire'))
  assert.equal(meltValue('???'), 0)
})

let uidSuivant = 0
const exemplaires = (nombre, rarity, level = 0, defId = 'oriflamme') =>
  Array.from({ length: nombre }, () => ({ uid: ++uidSuivant, defId, rarity, level }))
const contenu = inventory => inventory.map(r => `${r.defId} ${r.rarity} ${r.level ?? 0}`).sort()

test('douze communes et une rare de même relique comptent deux sortes', () => {
  assert.equal(countSortes([...exemplaires(12, 'commun'), ...exemplaires(1, 'rare')]), 2)
  assert.equal(countSortes([{ uid: 1, defId: 'disparue', rarity: 'rare' }]), 0)
  assert.equal(countSortes(), 0)
})

test('la troisième rare née d une fusion fusionne à son tour en légendaire', () => {
  const sac = [...exemplaires(2, 'rare'), ...exemplaires(2, 'commun')]
  const range = rangeInventory(sac, exemplaires(1, 'commun'), 30, 500)
  assert.deepEqual(contenu(range.inventory), ['oriflamme legendaire 0'])
  assert.deepEqual(range.fusions.map(f => [f.defId, f.from, f.relic.rarity]),
    [['oriflamme', 'commun', 'rare'], ['oriflamme', 'rare', 'legendaire']])
  assert.equal(range.nextUid, 502)
})

test('quatre communes d un coup donnent une rare et une commune', () => {
  const range = rangeInventory([], exemplaires(4, 'commun'), 30, 500)
  assert.deepEqual(contenu(range.inventory), ['oriflamme commun 0', 'oriflamme rare 0'])
})

test('trois légendaires ne fusionnent jamais sans geste', () => {
  const sac = exemplaires(3, 'legendaire')
  const range = rangeInventory(sac, [], 30, 500)
  assert.equal(range.inventory, sac)
  assert.deepEqual(range.fusions, [])
})

test('le rangement laisse les copies forgées au sac, sous la même sorte', () => {
  const sac = [...exemplaires(1, 'commun', 3), ...exemplaires(2, 'commun')]
  const range = rangeInventory(sac, exemplaires(1, 'commun'), 30, 500)
  assert.deepEqual(contenu(range.inventory), ['oriflamme commun 3', 'oriflamme rare 0'])
})

test('sac plein, une sorte plus forte arrive : la plus faible fond avec tous ses exemplaires', () => {
  const faibles = exemplaires(2, 'commun', 0, 'lame_rouillee')
  const sac = [...faibles, ...exemplaires(1, 'rare')]
  const range = rangeInventory(sac, exemplaires(1, 'legendaire', 0, 'oeil_faucon'), 2, 500)
  assert.deepEqual(contenu(range.inventory), ['oeil_faucon legendaire 0', 'oriflamme rare 0'])
  assert.deepEqual(range.melted.map(m => [m.defId, m.rarity, m.relics.length]), [['lame_rouillee', 'commun', 2]])
  assert.equal(meltGold(range.melted), 30)
  assert.equal(meltGold(range.melted, 1.5), 45)
})

test('la nouvelle venue fond si elle est la plus faible', () => {
  const sac = [...exemplaires(1, 'rare'), ...exemplaires(1, 'rare', 0, 'hache_brisee')]
  const range = rangeInventory(sac, exemplaires(1, 'commun', 0, 'lame_rouillee'), 2, 500)
  assert.equal(range.inventory.length, 2)
  assert.deepEqual(range.melted.map(m => m.defId), ['lame_rouillee'])
})

test('à force égale part la sorte qui a le moins d exemplaires, puis la plus ancienne', () => {
  const ancienne = exemplaires(1, 'commun', 0, 'hache_brisee')
  const double = exemplaires(2, 'commun', 0, 'lame_rouillee')
  const recente = exemplaires(1, 'commun', 0, 'cotte_maille')
  const arrivee = exemplaires(1, 'rare')
  assert.deepEqual(rangeInventory([...double, ...ancienne, ...recente], arrivee, 3, 500).melted.map(m => m.defId), ['hache_brisee'])
})

test('une commune très forgée survit à une rare brute qui vaut moins', () => {
  const forte = exemplaires(1, 'commun', 11, 'hache_brisee')
  const range = rangeInventory(forte, exemplaires(1, 'rare', 0, 'hache_brisee'), 1, 500)
  assert.deepEqual(contenu(range.inventory), ['hache_brisee commun 11'])
})

test('une arrivée qui complète un triple ne coûte aucune place', () => {
  const sac = [...exemplaires(2, 'commun'), ...exemplaires(1, 'commun', 0, 'lame_rouillee')]
  const range = rangeInventory(sac, exemplaires(1, 'commun'), 2, 500)
  assert.deepEqual(range.melted, [])
  assert.equal(countSortes(range.inventory), 2)
})

test('un sac au-dessus de sa capacité ne fond rien tant qu aucune sorte nouvelle n arrive', () => {
  const sac = Object.keys(RELIQUES).slice(0, 12).flatMap(defId => exemplaires(1, 'commun', 0, defId))
  assert.deepEqual(rangeInventory(sac, [], 5, 500).melted, [])
  assert.deepEqual(rangeInventory(sac, exemplaires(1, 'commun', 0, sac[0].defId), 5, 500).melted, [])
  const nouvelle = rangeInventory(sac, exemplaires(1, 'rare'), 5, 500)
  assert.equal(countSortes(nouvelle.inventory), 12)
  assert.equal(nouvelle.melted.length, 1)
})

test('ranger deux fois donne le même sac et un second rapport vide', () => {
  const premier = rangeInventory([], [...exemplaires(9, 'commun'), ...exemplaires(2, 'rare')], 1, 500)
  const second = rangeInventory(premier.inventory, [], 1, premier.nextUid)
  assert.equal(second.inventory, premier.inventory)
  assert.deepEqual([second.fusions, second.melted, second.nextUid], [[], [], premier.nextUid])
})

test('le catalogue compte vingt-quatre sortes, six par emplacement', () => {
  const defs = Object.values(RELIQUES)
  assert.equal(defs.length, 24)
  assert.deepEqual(RELIQUE_SLOTS.map(slot => defs.filter(d => d.slot === slot).length), [6, 6, 6, 6])
})

test('aucune relique générique ne dépasse le meilleur nombre de sa nature dans son emplacement', () => {
  const plafonds = {
    arme: { dmg: 6, crit: 3 }, armure: { dmg: 4, crit: 2 },
    banniere: { gold: 10, warcry: 14 }, amulette: { gold: 9, crit: 2 },
  }
  for (const [id, { slot, effect }] of Object.entries(RELIQUES)) {
    if (effect.contre) continue
    assert.ok(effect.base <= (plafonds[slot][effect.type] ?? 0), `${id} : ${effect.type} ${effect.base}`)
  }
})

test('le catalogue tient sous le plus petit inventaire en une seule rareté', () => {
  assert.ok(Object.keys(RELIQUES).length <= 30)
})

test('le pool couvre les quatre natures d effet, dont le critique', () => {
  const kinds = new Set(Object.values(RELIQUES).map(d => d.effect.type))
  assert.deepEqual([...kinds].sort(), ['crit', 'dmg', 'gold', 'warcry'])
})

test('les reliques de critique ajoutent des POINTS, donc restent modestes', () => {
  // +3 à la rareté commune, ×6 en légendaire = +18 points sur une base de 8.
  // Au-delà, une seule relique ferait basculer tout le système.
  for (const [id, def] of Object.entries(RELIQUES)) {
    if (def.effect.type !== 'crit') continue
    const legendaire = reliqueEffect(id, 'legendaire').pct
    assert.ok(legendaire <= 20, `${id} : +${legendaire} points est trop fort`)
  }
})

test('les reliques de critique sont réparties sur plusieurs slots', () => {
  // Sinon elles se concurrenceraient entre elles et une seule compterait.
  const slots = new Set(Object.values(RELIQUES).filter(d => d.effect.type === 'crit').map(d => d.slot))
  assert.ok(slots.size >= 2, `les reliques de crit ne tiennent que ${slots.size} slot(s)`)
})

// ---------- FORGE ET FUSION (US 26) ----------

test('les niveaux forgés majorent l effet, sans dériver en flottant', () => {
  const brut = reliqueEffect('hache_brisee', 'legendaire', 0).pct
  const forge = reliqueEffect('hache_brisee', 'legendaire', 5).pct
  assert.equal(brut, 36)
  assert.equal(forge, 63)                       // 36 × 1,75
  assert.equal(reliqueEffect('hache_brisee', 'rare', 3).pct, 21.8)
  // Sans arrondi, 6 × 2,5 × 1,45 donnerait 21,749999999999996.
  assert.ok(Number.isFinite(reliqueEffect('hache_brisee', 'rare', 3).pct))
})

test('levelMult clampe hors bornes', () => {
  assert.equal(levelMult(0), 1)
  assert.equal(levelMult(-3), 1)
  for (const absurde of [1e300, Infinity]) assert.equal(levelMult(absurde), levelMult(RELIC_LEVEL_LIMIT))
  for (const illisible of [NaN, null, 'nawak']) assert.equal(levelMult(illisible), 1)
  assert.equal(levelMult(undefined), 1, 'une relique de save ancienne n a pas de niveau')
})

test('le coût de forge croît avec le niveau ET avec la rareté', () => {
  assert.ok(forgeCost('rare', 0) > forgeCost('commun', 0))
  assert.ok(forgeCost('legendaire', 0) > forgeCost('rare', 0))
  assert.ok(forgeCost('commun', 3) > forgeCost('commun', 0))
  assert.equal(forgeCost('commun', RELIC_TIER_LEVELS), null, 'plus rien à forger au plafond de départ')
  assert.equal(forgeCost('commun', 15, 15), null)
  assert.equal(forgeCost('commun', 15, 20), 2000 * 3125 ** 3, 'aucun plafond dur au-dessus de la profondeur')
  assert.equal(forgeCost('nawak', 0), null)
})

test('forgeRelique débite, monte le niveau, et reste pure', () => {
  const relic = { uid: 1, defId: 'lame_rouillee', rarity: 'commun', level: 0 }
  const res = forgeRelique(relic, 5000)
  assert.equal(res.relic.level, 1)
  assert.equal(res.gold, 5000 - forgeCost('commun', 0))
  assert.equal(relic.level, 0, 'l instance passée ne doit pas être mutée')
})

test('forgeRelique refuse sans or, au max, ou sur une relique fantôme', () => {
  const relic = { uid: 1, defId: 'lame_rouillee', rarity: 'commun', level: 0 }
  assert.equal(forgeRelique(relic, 1), null)
  assert.equal(forgeRelique({ ...relic, level: RELIC_TIER_LEVELS }, 1e18), null)
  assert.equal(forgeRelique({ ...relic, level: 15 }, 1e18, 15), null)
  assert.equal(forgeRelique({ ...relic, level: 15 }, 1e18, 20).relic.level, 16)
  assert.equal(forgeRelique({ ...relic, defId: 'disparue' }, 1e9), null)
  assert.equal(forgeRelique(null, 1e9), null)
})

test('nextRarity suit l échelle et s arrête à légendaire', () => {
  assert.equal(nextRarity('commun'), 'rare')
  assert.equal(nextRarity('rare'), 'legendaire')
  assert.equal(nextRarity('legendaire'), null)
  assert.equal(nextRarity('nawak'), null)
})

test('fusableGroups ne propose que ce qui est réellement fusionnable', () => {
  const inv = [
    { uid: 1, defId: 'lame_rouillee', rarity: 'commun' },
    { uid: 2, defId: 'lame_rouillee', rarity: 'commun' },
    { uid: 3, defId: 'lame_rouillee', rarity: 'commun' },
    { uid: 4, defId: 'oriflamme', rarity: 'commun' },
    // Trois légendaires : aucune rareté au-dessus, donc pas fusionnables.
    { uid: 5, defId: 'heaume_terni', rarity: 'legendaire' },
    { uid: 6, defId: 'heaume_terni', rarity: 'legendaire' },
    { uid: 7, defId: 'heaume_terni', rarity: 'legendaire' },
  ]
  const groups = fusableGroups(inv)
  assert.equal(groups.length, 1)
  assert.deepEqual(groups[0], { defId: 'lame_rouillee', rarity: 'commun' })
})

test('fusableGroups ignore les reliques fantômes', () => {
  const inv = Array.from({ length: 3 }, (_, i) => ({ uid: i, defId: 'disparue', rarity: 'commun' }))
  assert.deepEqual(fusableGroups(inv), [])
  assert.deepEqual(fusableGroups(), [])
})

test('fuseRelique consomme trois exemplaires et monte la rareté', () => {
  const inv = Array.from({ length: 3 }, (_, i) => ({ uid: i, defId: 'lame_rouillee', rarity: 'commun', level: 0 }))
  const res = fuseRelique(inv, 'lame_rouillee', 'commun', 42)
  assert.equal(res.relic.rarity, 'rare')
  assert.equal(res.relic.uid, 42)
  assert.equal(res.inventory.length, 0)
})

test('une copie forgée ne fusionne jamais toute seule', () => {
  const copie = (uid, level) => ({ uid, defId: 'oriflamme', rarity: 'commun', level })
  const inv = [copie(1, 4), copie(2, 0), copie(3, 2), copie(4, 0)]
  assert.deepEqual(fusableGroups(inv), [])
  assert.equal(fuseRelique(inv, 'oriflamme', 'commun', 9), null)
  const res = fuseRelique([...inv, copie(5, 0)], 'oriflamme', 'commun', 9)
  assert.deepEqual(res.inventory.map(r => r.uid), [1, 3])
  assert.equal(res.relic.level, 0)
})

test('fuseRelique refuse en dessous de trois, ou au sommet de l échelle', () => {
  const two = Array.from({ length: 2 }, (_, i) => ({ uid: i, defId: 'lame_rouillee', rarity: 'commun' }))
  assert.equal(fuseRelique(two, 'lame_rouillee', 'commun', 1), null)
  const legend = Array.from({ length: 3 }, (_, i) => ({ uid: i, defId: 'lame_rouillee', rarity: 'legendaire' }))
  assert.equal(fuseRelique(legend, 'lame_rouillee', 'legendaire', 1), null)
})

test('la fonte rend davantage sur une relique forgée', () => {
  assert.equal(meltValue('legendaire', 0), 200)
  assert.equal(meltValue('legendaire', RELIC_TIER_LEVELS), 350)
  assert.equal(meltValue('commun'), 15, 'sans niveau précisé, valeur de base')
})

test('BORNE D ÉQUILIBRE : chaque palier de cinq niveaux majore de 75%', () => {
  for (const id of Object.keys(RELIQUES)) {
    for (let level = RELIC_TIER_LEVELS; level <= 100; level += RELIC_TIER_LEVELS) {
      assert.equal((levelMult(level) / levelMult(level - RELIC_TIER_LEVELS)).toFixed(2), '1.75', id)
    }
  }
})

test('BORNE D ÉQUILIBRE : plafond par NATURE d effet au premier palier', () => {
  const max = { dmg: 0, gold: 0, crit: 0, niche: 0 }
  for (const id of Object.keys(RELIQUES)) {
    const e = reliqueEffect(id, 'legendaire', RELIC_TIER_LEVELS)
    const nature = e.contre ? 'niche' : e.type
    max[nature] = Math.max(max[nature] ?? 0, e.pct)
  }
  assert.ok(max.dmg <= 70, `+${max.dmg}% de dégâts par slot est trop`)
  assert.ok(max.niche <= 160, `+${max.niche}% de dégâts de niche par slot est trop`)
  assert.ok(max.gold <= 120, `+${max.gold}% d or par slot est trop`)
  assert.ok(max.crit <= 35, `+${max.crit} pts de critique par slot est trop`)
})

test('le plafond de forge monte de cinq niveaux toutes les cinq zones, sans limite', () => {
  assert.deepEqual([0, 1, 5, 6, 10, 11, 15, 16, 21, 200].map(maxForgeLevel), [5, 5, 5, 10, 10, 15, 15, 20, 25, 200])
  assert.equal(maxForgeLevel(undefined), 5)
  assert.equal(maxForgeLevel(NaN), 5)
})

test('le prochain plafond annoncé est celui qu on obtient réellement', () => {
  assert.deepEqual(nextForgeCap(0), { level: 10, zone: 6 })
  assert.deepEqual(nextForgeCap(8), { level: 15, zone: 11 })
  assert.deepEqual(nextForgeCap(11), { level: 20, zone: 16 })
  for (const profondeur of [0, 6, 11, 16, 57, 300]) {
    const { level, zone } = nextForgeCap(profondeur)
    assert.equal(maxForgeLevel(zone), level)
    assert.ok(maxForgeLevel(zone - 1) < level)
  }
})

test('les niveaux 0 à 5 gardent la valeur et le prix d avant les paliers', () => {
  for (let level = 0; level <= 5; level++) {
    assert.ok(Math.abs(levelMult(level) - (1 + 0.15 * level)) < 1e-12, `niveau ${level}`)
  }
  for (const [rarity, base] of [['commun', 2000], ['rare', 12000], ['legendaire', 80000]]) {
    for (let level = 0; level < 5; level++) assert.equal(forgeCost(rarity, level, 15), base * 3 ** level)
  }
})

test('chaque niveau vaut plus et coûte plus que le précédent', () => {
  for (let level = 1; level <= 100; level++) assert.ok(levelMult(level) > levelMult(level - 1))
  for (let level = 1; level < 100; level++) {
    assert.ok(forgeCost('rare', level, 100) > forgeCost('rare', level - 1, 100))
  }
  assert.equal(forgeCost('legendaire', 5, 10), 80000 * 3125)
})

test('tout niveau payable vaut plus que le précédent, et un prix infini ne se paie jamais', () => {
  for (const rarity of Object.keys(RARITIES)) {
    let level = 0
    while (Number.isFinite(forgeCost(rarity, level, Infinity))) {
      assert.ok(levelMult(level + 1) > levelMult(level), `${rarity} +${level + 1}`)
      level += 1
    }
    assert.ok(level >= 430 && level < RELIC_LEVEL_LIMIT, `${rarity} : prix infini dès +${level}`)
    const relic = { uid: 1, defId: 'oriflamme', rarity, level }
    assert.equal(forgeRelique(relic, Infinity, Infinity), null)
    assert.equal(sacrificeRelique(relic, [{ ...relic, uid: 2 }, { ...relic, uid: 3 }], Infinity), null)
  }
})

test('une save au niveau absurde ne produit jamais de NaN', () => {
  for (const level of [1e300, 1e6, -7, 2.5, 'nawak', null]) {
    const relic = { uid: 1, defId: 'oriflamme', rarity: 'legendaire', level }
    const relue = parseSave(JSON.stringify(serialize({ inventory: [relic] }))).inventory[0]
    assert.ok(Number.isFinite(reliqueEffect(relue.defId, relue.rarity, relue.level).pct), `effet à ${level}`)
    assert.ok(Number.isFinite(meltValue(relue.rarity, relue.level)), `fonte à ${level}`)
    const cost = forgeCost(relue.rarity, relue.level, Infinity)
    assert.ok(cost > 0, `prix à ${level}`)
    const forge = forgeRelique(relue, 1e12, Infinity)
    if (forge) assert.ok(forge.gold >= 0 && Number.isInteger(forge.relic.level), `forge à ${level}`)
  }
})

test('forgeRelique franchit le premier palier seulement si la profondeur l autorise', () => {
  const relic = { uid: 1, defId: 'oriflamme', rarity: 'commun', level: 5 }
  assert.equal(forgeRelique(relic, 1e12, maxForgeLevel(5)), null)
  assert.equal(forgeRelique(relic, 1e12, maxForgeLevel(6)).relic.level, 6)
})

const legendaire = (uid, level = 0, defId = 'oriflamme') => ({ uid, defId, rarity: 'legendaire', level })

test('le sacrifice consomme les deux copies les moins forgées et préserve la Patine', () => {
  const portee = { ...legendaire(1, 4), equippedAt: 1234 }
  const inv = [legendaire(2, 3), legendaire(3, 0), legendaire(4, 0, 'banniere_loup'), legendaire(5, 1)]
  const res = sacrificeRelique(portee, inv, 5)
  assert.deepEqual(res.relic, { ...portee, level: 5 })
  assert.deepEqual(res.inventory.map(r => r.uid), [2, 4])
  assert.equal(portee.level, 4)
  assert.equal(inv.length, 4)
})

test('le sacrifice refuse au plafond, sans copie, sous légendaire, ou une copie plus forgée', () => {
  const deux = [legendaire(2), legendaire(3)]
  assert.equal(sacrificeRelique(legendaire(1), [legendaire(2)], 5), null)
  assert.equal(sacrificeRelique(legendaire(1, 5), deux, 5), null)
  assert.equal(sacrificeRelique(legendaire(1, 15), deux, 15), null)
  assert.equal(sacrificeRelique(legendaire(1, 15), deux, 20).relic.level, 16)
  assert.equal(sacrificeRelique(legendaire(1), [], 5), null)
  assert.equal(sacrificeRelique(null, [legendaire(2)], 5), null)
  assert.equal(sacrificeRelique(legendaire(1, 1), [legendaire(2, 3)], 5), null)
  const rare = { uid: 1, defId: 'oriflamme', rarity: 'rare' }
  assert.deepEqual(sacrificeCandidates(rare, [{ ...rare, uid: 2 }]), [])
})

test('l inventaire tient une ligne par sorte, qui montre l exemplaire le plus forgé', () => {
  const inv = [
    { uid: 1, defId: 'oriflamme', rarity: 'commun' },
    { uid: 2, defId: 'lame_rouillee', rarity: 'commun' },
    { uid: 3, defId: 'oriflamme', rarity: 'commun', level: 0 },
    { uid: 4, defId: 'oriflamme', rarity: 'commun', level: 2 },
    { uid: 5, defId: 'hache_brisee', rarity: 'rare' },
    { uid: 6, defId: 'disparue', rarity: 'rare' },
  ]
  const piles = stackInventory(inv)
  assert.deepEqual(piles.map(p => [p.relic.uid, p.count, p.level]), [[5, 1, 0], [2, 1, 0], [4, 3, 2]])
  assert.equal(new Set(piles.map(p => p.key)).size, piles.length)
  assert.deepEqual(stackInventory(), [])
})

test('une save d avant les paliers recharge ses reliques à la même valeur', () => {
  const portee = { uid: 1, defId: 'oriflamme', rarity: 'legendaire', level: 5, equippedAt: 1000 }
  const ancienne = {
    inventory: [{ uid: 2, defId: 'lame_rouillee', rarity: 'commun' }, { uid: 3, defId: 'oeil_faucon', rarity: 'rare', level: 3 }],
    equipped: { arme: null, armure: null, banniere: portee, amulette: null },
  }
  const relue = parseSave(JSON.stringify(serialize(ancienne)))
  assert.deepEqual(relue.inventory, ancienne.inventory)
  assert.deepEqual(relue.equipped, ancienne.equipped)
  const { defId, rarity, level } = relue.equipped.banniere
  assert.deepEqual(reliqueEffect(defId, rarity, level), { type: 'gold', pct: 105 })
  assert.deepEqual(relue.inventory.map(r => reliqueEffect(r.defId, r.rarity, r.level).pct), [5, 7.3])
  assert.equal(forgeCost(rarity, level, maxForgeLevel(5)), null)
  assert.equal(countSortes(relue.inventory), 2)
})

test('chaque relique de niche vise un type d ennemi réel, ou les boss', () => {
  const niches = Object.entries(RELIQUES).filter(([, d]) => d.effect.contre)
  assert.equal(niches.length, 4)
  for (const [id, d] of niches) {
    assert.ok(d.effect.contre === 'boss' || ENEMY_TYPES[d.effect.contre], id)
    assert.ok(NICHE_LABELS[d.effect.contre], id)
  }
})

test('une relique de niche bat les génériques de son slot dans sa niche, et ne vaut rien ailleurs', () => {
  for (const [id, d] of Object.entries(RELIQUES)) {
    const { contre } = d.effect
    if (!contre) continue
    const e = reliqueEffect(id, 'commun')
    const [type, boss] = contre === 'boss' ? ['bete', true] : [contre, false]
    const generiques = Object.entries(RELIQUES)
      .filter(([, g]) => g.slot === d.slot && g.effect.type === 'dmg' && !g.effect.contre)
      .map(([g]) => relicDamageMult([reliqueEffect(g, 'commun')], type, boss))
    assert.ok(relicDamageMult([e], type, boss) > Math.max(1, ...generiques), id)
    assert.equal(relicDamageMult([e], 'bete', false), 1, id)
  }
})

test('les dégâts de niche et les dégâts génériques s additionnent', () => {
  const effets = [
    reliqueEffect('epee_pourfendeuse', 'commun'),
    reliqueEffect('heaume_tueur_rois', 'commun'),
    reliqueEffect('oriflamme', 'commun'),
  ]
  assert.equal(relicDamageMult(effets, 'demon', true), 1.25)
  assert.equal(relicDamageMult(effets, 'demon', false), 1.15)
  assert.equal(relicDamageMult(effets, 'ombre', true), 1.1)
  assert.equal(relicDamageMult([], 'demon', true), 1)
  assert.equal(relicDamageMult([reliqueEffect('hache_brisee', 'commun')]), 1.06)
})

test('le Cor du Héraut allonge le Cri, sans jamais dépasser le double', () => {
  assert.equal(warCryDurationMult([]), 1)
  assert.equal(warCryDurationMult([reliqueEffect('cor_heraut', 'commun')]).toFixed(2), '1.14')
  const forge = reliqueEffect('cor_heraut', 'legendaire', maxForgeLevel(11))
  assert.equal(warCryDurationMult([forge]), WARCRY_DURATION_MAX)
  assert.equal(applyRelicMult(forge, 3).pct, 100, 'l effet affiché est l effet appliqué')
  assert.equal(applyRelicMult(reliqueEffect('oriflamme', 'commun'), 3).pct, 30)
})

test('les libellés disent la cible, et les totaux ne mélangent pas les niches', () => {
  const effets = ['epee_pourfendeuse', 'cor_heraut', 'cotte_maille', 'hache_brisee'].map(id => reliqueEffect(id, 'commun'))
  assert.deepEqual(sumEffects(effets).map(t => [t.pct, t.label]), [
    [10, '\u202f% dégâts'],
    [15, '\u202f% dégâts contre les démons'],
    [14, '\u202f% durée du Cri de Guerre'],
  ])
  assert.equal(effectLabel(reliqueEffect('heaume_tueur_rois', 'commun')), '\u202f% dégâts contre les boss')
})

test('chaque relique a son icône, et l emoji reste quand elle manque', () => {
  for (const id of Object.keys(RELIQUES)) {
    assert.ok(existsSync(new URL(`../assets/sprites/relique_${id}.webp`, import.meta.url)), `icône absente : ${id}`)
  }
  const defs = reliquesWithSprites({ relique_oriflamme: '/o.webp' })
  assert.equal(defs.oriflamme.spriteUrl, '/o.webp')
  assert.equal(defs.lame_rouillee.spriteUrl, null)
  assert.equal(defs.lame_rouillee.sprite, RELIQUES.lame_rouillee.sprite)
})

test('les enclumes se remplissent, puis repartent à zéro quand le palier suivant est ouvert', () => {
  assert.deepEqual(forgeProgress(0, 5), { maxed: false, tier: 1, pips: 0 })
  assert.deepEqual(forgeProgress(3, 5), { maxed: false, tier: 1, pips: 3 })
  assert.deepEqual(forgeProgress(5, 5), { maxed: true, tier: 1, pips: 5 })
  assert.deepEqual(forgeProgress(5, 10), { maxed: false, tier: 2, pips: 0 })
  assert.deepEqual(forgeProgress(10, 10), { maxed: true, tier: 2, pips: 5 })
  assert.deepEqual(forgeProgress(12, 15), { maxed: false, tier: 3, pips: 2 })
  assert.deepEqual(forgeProgress(15, 15), { maxed: true, tier: 3, pips: 5 })
})

const mythique = (uid, level = 0, defId = 'oriflamme') => ({ uid, defId, rarity: 'mythique', level })

test('aucun butin ne tire jamais de mythique, quelle que soit la Fortune', () => {
  assert.equal(RARITIES.mythique.weight, 0)
  const tables = [null, TRESOR_DU_TOUR.poids, ...Array.from({ length: 12 }, (_, i) => rarityWeights(i))]
  for (const poids of tables) {
    for (let i = 0; i < 10000; i++) {
      const jets = [0, i / 10000]
      assert.notEqual(rollRelique(() => jets.shift(), poids).rarity, 'mythique')
    }
  }
  assert.notEqual(rollRelique(seqRng([0, 0.9999999999])).rarity, 'mythique')
})

test('une mythique vaut une légendaire de même niveau, et se forge au même prix', () => {
  assert.deepEqual(reliqueEffect('oriflamme', 'mythique', 5), reliqueEffect('oriflamme', 'legendaire', 5))
  assert.equal(forgeCost('mythique', 5, 10), forgeCost('legendaire', 5, 10))
  assert.equal(meltValue('mythique'), 800)
})

test('une mythique ne fond jamais, même la plus ancienne d un sac plein', () => {
  const res = rangeInventory([mythique(0)], [legendaire(5, 0, 'hache_brisee')], 1, 6)
  assert.deepEqual(res.inventory, [mythique(0)])
  assert.deepEqual(res.melted.map(m => [m.defId, m.rarity]), [['hache_brisee', 'legendaire']])
})

test('une mythique absorbe deux légendaires identiques et n est jamais sacrifiée', () => {
  const sac = [legendaire(2), legendaire(3), mythique(4)]
  const res = sacrificeRelique(mythique(1), sac, 5)
  assert.equal(res.relic.level, 1)
  assert.deepEqual(res.inventory, [mythique(4)])
  assert.deepEqual(sacrificeCandidates(legendaire(1), [mythique(2), mythique(3)]), [])
})

test('ni les légendaires ni les mythiques ne fondent l une dans l autre sans geste', () => {
  assert.deepEqual(fusableGroups([legendaire(1), legendaire(2), legendaire(3)]), [])
  assert.deepEqual(fusableGroups([mythique(1), mythique(2), mythique(3)]), [])
  assert.equal(nextRarity('legendaire'), null)
})

test('à effet égal, la mythique passe avant la légendaire', () => {
  const piles = stackInventory([legendaire(1), mythique(2)])
  assert.deepEqual(piles.map(p => p.relic.rarity), ['mythique', 'legendaire'])
})

const haches = (...levels) => levels.map((level, i) => ({ uid: i + 1, defId: 'hache_brisee', rarity: 'legendaire', level }))
const nue = () => Object.fromEntries(RELIQUE_SLOTS.map(slot => [slot, null]))

test('three legendaries of a kind offer one mythic, two offer nothing', () => {
  assert.deepEqual(fusionsMythiques(haches(0, 0), nue()), [])
  assert.deepEqual(fusionsMythiques(haches(0, 0, 0), nue()).map(f => [f.defId, f.slot, f.level]), [['hache_brisee', 'arme', 0]])
  assert.equal(forgerMythique(haches(0, 0), nue(), 'hache_brisee', 50), null)
})

test('the mythic goes to the bag, born at the best level of the three it takes', () => {
  const autre = { uid: 9, defId: 'lame_rouillee', rarity: 'rare', level: 18, equippedAt: 1 }
  const equipped = { ...nue(), arme: autre }
  const res = forgerMythique(haches(0, 7, 0), equipped, 'hache_brisee', 50)
  assert.equal(res.portee, false)
  assert.equal(res.equipped.arme, autre)
  assert.deepEqual(res.relic, { uid: 50, defId: 'hache_brisee', rarity: 'mythique', level: 7 })
  assert.deepEqual(res.inventory, [res.relic])
})

test('with more than three, the three lowest go and one touch takes three only', () => {
  const res = forgerMythique(haches(7, 0, 0, 0, 0, 0), nue(), 'hache_brisee', 50)
  assert.deepEqual(res.inventory.filter(r => r.rarity === 'legendaire').map(r => r.level), [7, 0, 0])
  assert.equal(forgerMythique(res.inventory, res.equipped, 'hache_brisee', 51), null)
})

test('the mythic takes the level and patina of the worn legendary of its kind, and is worn', () => {
  const portee = { uid: 20, defId: 'hache_brisee', rarity: 'legendaire', level: 12, equippedAt: 1234 }
  const res = forgerMythique(haches(0, 0, 0), { ...nue(), arme: portee }, 'hache_brisee', 50)
  assert.equal(res.portee, true)
  assert.deepEqual(res.equipped.arme, { uid: 50, defId: 'hache_brisee', rarity: 'mythique', level: 12, equippedAt: 1234 })
  assert.deepEqual(res.inventory, [portee])
})

test('a mythic already owned stops the offer, its doubles are left to the sacrifice', () => {
  const mythe = { uid: 30, defId: 'hache_brisee', rarity: 'mythique', level: 0 }
  assert.deepEqual(fusionsMythiques(haches(0, 0, 0), { ...nue(), arme: mythe }), [])
  assert.deepEqual(fusionsMythiques([...haches(0, 0, 0), mythe], nue()), [])
  assert.equal(sacrificeRelique(mythe, haches(0, 0, 0), 5).relic.level, 1)
})

const worn = ids => ids.map((defId, uid) => ({ uid, defId, rarity: 'commun' }))
const fourWorn = worn(['hache_brisee', 'peau_loup', 'oriflamme', 'pierre_foudre'])
const sweep = Array.from({ length: 960 }, (_, i) => (i + 0.5) / 960)
const tally = (portees, share) => sweep.reduce((counts, roll) => {
  const { defId } = rollRelique(seqRng([roll, 0]), null, portees, share)
  return { ...counts, [defId]: (counts[defId] ?? 0) + 1 }
}, {})

test('with nothing worn or a zero share, the draw is the plain one', () => {
  const ids = Object.keys(RELIQUES)
  const edges = [0, 0.9999999999999999, ...ids.flatMap((_, i) => [i / ids.length, (i + 1) / ids.length - 1e-12])]
  for (const roll of [...sweep, ...edges]) {
    const plain = ids[Math.floor(roll * ids.length)]
    assert.equal(rollRelique(seqRng([roll, 0])).defId, plain)
    assert.equal(rollRelique(seqRng([roll, 0]), null, []).defId, plain)
    assert.equal(rollRelique(seqRng([roll, 0]), null, fourWorn, 0).defId, plain)
  }
})

test('each worn relic draws its share of the drops to its own kind', () => {
  assert.equal(WORN_DROP_SHARE, 0.025)
  const counts = tally(fourWorn)
  for (const id of Object.keys(RELIQUES)) {
    assert.equal(counts[id], fourWorn.some(r => r.defId === id) ? 60 : 36, id)
  }
})

test('the worn share takes no extra roll and stays in the catalogue at both ends', () => {
  for (const roll of [0, 0.9999999999999999]) {
    const rolls = [roll, 0.8]
    const drop = rollRelique(() => rolls.shift(), null, fourWorn)
    assert.ok(RELIQUES[drop.defId])
    assert.equal(drop.rarity, 'rare')
    assert.equal(rolls.length, 0)
  }
})

test('a ghost relic worn draws nothing', () => {
  assert.deepEqual(tally(worn(['disparue'])), tally([]))
})

test('forging to the max buys every level the gold allows, up to the cap', () => {
  const lame = { uid: 1, defId: 'lame_rouillee', rarity: 'commun', level: 0 }
  assert.deepEqual(forgeReliqueMax(lame, 10000, 5), { gold: 2000, relic: { ...lame, level: 2 }, levels: 2, cost: 8000 })
  assert.deepEqual(forgeReliqueMax(lame, 1e9, 5), { gold: 1e9 - 242000, relic: { ...lame, level: 5 }, levels: 5, cost: 242000 })
  assert.equal(forgeReliqueMax(lame, 1999, 5), null)
  assert.equal(forgeReliqueMax({ ...lame, level: 5 }, 1e9, 5), null)
  assert.equal(forgeReliqueMax(null, 1e9, 5), null)
})

test('forging to the max stops where the effect stops growing', () => {
  const cor = { uid: 1, defId: 'cor_heraut', rarity: 'legendaire', level: 0 }
  const lot = forgeReliqueMax(cor, 1e18, 25)
  const pct = level => applyRelicMult(reliqueEffect('cor_heraut', 'legendaire', level)).pct
  assert.ok(lot.relic.level < 25)
  assert.equal(pct(lot.relic.level + 1), pct(lot.relic.level))
  assert.ok(pct(lot.relic.level - 1) < pct(lot.relic.level))
})
