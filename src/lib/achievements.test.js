import test from 'node:test'
import assert from 'node:assert/strict'
import {
  ACHIEVEMENTS, ACHIEVEMENT_RARITIES, ACHIEVEMENT_STATS,
  newlyUnlocked, achievementEffects, progress, sanitizeAchievements, achievementById,
} from './achievements.js'
import { unitCost } from './economy.js'
import { TROOPS, zoneAt } from './content.js'
import { TREE } from './tree.js'
import { TRAINING } from './upgrades.js'
import { FAMILLE_IDS } from './familles.js'
import { TROOP_LEGENDS } from './legende-troupes.js'

test('le catalogue dépasse 200 succès, tous présentables et sans doublon', () => {
  assert.ok(ACHIEVEMENTS.length >= 200, `${ACHIEVEMENTS.length} succès`)
  const ids = ACHIEVEMENTS.map(a => a.id)
  assert.equal(new Set(ids).size, ids.length, 'ids uniques')
  for (const a of ACHIEVEMENTS) {
    assert.ok(a.name, `${a.id} sans nom`)
    assert.ok(a.desc, `${a.id} sans description`)
    assert.ok(a.sprite, `${a.id} sans emoji`)
    assert.ok(ACHIEVEMENT_RARITIES[a.rarity], `${a.id} : rareté « ${a.rarity} » inconnue`)
    assert.ok(ACHIEVEMENT_STATS.includes(a.stat), `${a.id} : stat « ${a.stat} » inconnue`)
    assert.equal(typeof a.test, 'function', `${a.id} sans prédicat`)
  }
})

test('les quatre raretés sont représentées et ordonnées', () => {
  const vus = new Set(ACHIEVEMENTS.map(a => a.rarity))
  for (const r of Object.keys(ACHIEVEMENT_RARITIES)) assert.ok(vus.has(r), `aucun succès ${r}`)
  const m = ACHIEVEMENT_RARITIES
  assert.ok(m.commun.mult < m.rare.mult)
  assert.ok(m.rare.mult < m.legendaire.mult)
  assert.ok(m.legendaire.mult < m.mythique.mult)
})

test('chaque stat porte une part réelle du catalogue', () => {
  // Un catalogue où 90% des succès majorent les dégâts ferait des trois autres
  // stats de la décoration.
  for (const stat of ACHIEVEMENT_STATS) {
    const n = ACHIEVEMENTS.filter(a => a.stat === stat).length
    assert.ok(n >= ACHIEVEMENTS.length * 0.1, `${stat} n'a que ${n} succès sur ${ACHIEVEMENTS.length}`)
  }
})

test('les multiplicateurs restent LÉGERS, même tout débloqué', () => {
  // Le garde-fou de la demande : « des multiplicateurs légers ». 200 bonus qui
  // s'empilent, même minuscules, déplacent la courbe — le total est borné ici
  // et mesuré au simulateur avant d'être figé.
  const tout = achievementEffects(ACHIEVEMENTS.map(a => a.id))
  for (const [stat, v] of Object.entries(tout)) {
    assert.ok(v > 1, `${stat} ne rapporte rien`)
    assert.ok(v <= 2.5, `${stat} atteint ×${v.toFixed(2)} : ce n'est plus léger`)
  }
  // Et le cumul des quatre doit rester sous un ordre de grandeur.
  const produit = Object.values(tout).reduce((a, b) => a * b, 1)
  assert.ok(produit < 10, `cumul ×${produit.toFixed(2)}`)
})

test('un état vierge ne débloque rien', () => {
  // Le piège classique : un seuil à 0 qui offre un succès au premier chargement.
  assert.deepEqual(newlyUnlocked({}, []), [])
  assert.deepEqual(newlyUnlocked(undefined, undefined), [])
})

test('les effets sont multiplicatifs et ne comptent chaque succès qu une fois', () => {
  const un = ACHIEVEMENTS.find(a => a.rarity === 'commun' && a.stat === 'dmgMult')
  const seul = achievementEffects([un.id]).dmgMult
  assert.equal(seul.toFixed(6), ACHIEVEMENT_RARITIES.commun.mult.toFixed(6))
  assert.equal(achievementEffects([un.id, un.id]).dmgMult.toFixed(6), (seul * seul).toFixed(6),
    'la liste est la source, le dédoublonnage appartient à sanitize')
  assert.equal(achievementEffects(['inconnu']).dmgMult, 1, 'un id inconnu ne multiplie rien')
})

test('un succès déjà obtenu n est pas re-signalé', () => {
  const snap = { bossKills: 3 }
  const first = newlyUnlocked(snap, [])
  assert.ok(first.length >= 1)
  assert.deepEqual(newlyUnlocked(snap, first), [])
})

test('les paliers d une famille tombent dans l ordre, sans en sauter', () => {
  const a = newlyUnlocked({ bossKills: 6 }, []).filter(id => id.startsWith('boss-'))
  assert.deepEqual(a, ['boss-1', 'boss-5', 'boss-20'])
})

test('un prédicat qui explose ne fait pas tomber les autres', () => {
  const out = newlyUnlocked({ counts: null, bossKills: 1 }, [])
  assert.ok(out.includes('boss-1'))
})

test('les succès uniques demandent un état, pas une quantité', () => {
  const troisTiers = { counts: { paysan: 10, soldat: 10, chevalier: 10 } }
  assert.equal(newlyUnlocked(troisTiers, []).includes('armee-complete'), false)
  const quatre = { counts: { paysan: 1, soldat: 1, chevalier: 1, champion: 1 } }
  assert.equal(newlyUnlocked(quatre, []).includes('armee-complete'), false)
  const cinq = { counts: { ...quatre.counts, paladin: 1 } }
  assert.ok(newlyUnlocked(cinq, []).includes('armee-complete'))
})

test('les deux couches de prestige ont leurs propres familles', () => {
  assert.ok(newlyUnlocked({ prestigeCount: 1 }, []).includes('croisade-1'))
  assert.ok(newlyUnlocked({ legendeCount: 1 }, []).includes('legende-1'))
  assert.ok(newlyUnlocked({ pantheonSpent: 10 }, []).includes('pantheon-10'))
})

test('progress compte ce qui est fait, en ignorant les ids inconnus', () => {
  assert.deepEqual(progress([]), { done: 0, total: ACHIEVEMENTS.length })
  assert.equal(progress(['boss-1', 'nawak']).done, 1)
})

test('sanitize protège d une save trafiquée', () => {
  assert.deepEqual(sanitizeAchievements(null), [])
  assert.deepEqual(sanitizeAchievements(['boss-1', 'boss-1', 42, 'faux']), ['boss-1'])
})

test('achievementById répond sur le catalogue et rien d autre', () => {
  assert.ok(achievementById('boss-1').name.includes('boss'))
  assert.equal(achievementById('nope'), null)
})

const IDS_DEJA_SAUVES = {
  'troupe-paysan': [10, 50, 150, 400, 1000, 2500, 6000, 15000],
  'troupe-soldat': [10, 50, 150, 400, 1000, 2500, 6000, 15000],
  'troupe-chevalier': [10, 50, 150, 400, 1000, 2500, 6000, 15000],
  'troupe-champion': [10, 50, 150, 400, 1000, 2500, 6000, 15000],
  profondeur: [2, 3, 5, 7, 10, 13, 16, 20, 25, 30, 40, 50, 65, 80, 100, 125, 150, 200, 250, 300],
  boss: [1, 5, 20, 60, 150, 400, 1000, 2500, 6000, 15000, 40000, 100000],
  vagues: [25, 100, 400, 1200, 4000, 12000, 35000, 100000, 300000, 1e6, 3e6, 1e7],
  crit: [10, 100, 500, 2000, 8000, 25000, 80000, 250000, 750000, 2e6, 6e6, 2e7],
  actifs: [5, 25, 100, 400, 1200, 3500, 10000, 30000, 90000, 250000, 700000, 2e6],
  reliques: [1, 5, 20, 60, 150, 400, 1000, 2500, 6000, 15000, 40000, 100000],
  legendaires: [1, 5, 20, 60, 150, 400, 1000, 3000],
  forge: [1, 5, 20, 60, 150, 400, 1000, 3000],
  fusion: [1, 5, 20, 60, 150, 400, 1000, 3000],
  or: [1000, 25000, 5e5, 1e7, 2e8, 5e9, 1e11, 2e12, 5e13, 1e15, 2e16, 5e17, 1e19, 1e21],
  croisade: [1, 3, 10, 25, 60, 150, 350, 800, 2000, 5000, 12000, 30000],
  legende: [1, 3, 8, 20, 50, 120, 300, 750, 2000, 5000],
  arbre: [1, 5, 12, 22, 32, 42, 48, 50],
  pantheon: [1, 10, 40, 120, 350, 1000, 3000, 9000, 27000, 80000],
  ameliorations: [1, 5, 15, 35, 70, 130, 220, 350],
}

const PLAFONDS = {
  'troupe-paysan': 400, 'troupe-soldat': 400, 'troupe-chevalier': 400, 'troupe-champion': 400,
  profondeur: 50, boss: 2000, vagues: 30000, crit: 300000, actifs: 3000, reliques: 3000,
  legendaires: 350, forge: 100, fusion: 100, or: 1e21, croisade: 40, legende: 12,
  arbre: TREE.length, pantheon: 250,
  'familles-completes': FAMILLE_IDS.length, 'troupes-legendaires': TROOP_LEGENDS.length,
  ameliorations: Object.keys(TROOPS).length * TRAINING.maxLevel,
}

const paliers = prefix => ACHIEVEMENTS.filter(a => a.family === prefix)
  .map(a => a.progress({ counts: {} }).target)

test('les ids présents dans les sauvegardes existantes survivent au réétalonnage', () => {
  const attendus = Object.entries(IDS_DEJA_SAUVES).flatMap(([p, ns]) => ns.map(n => `${p}-${n}`))
  assert.equal(attendus.length + 9 + 28, ACHIEVEMENTS.length)
  assert.deepEqual(sanitizeAchievements(attendus), attendus)
})

test('aucun palier ne dépasse ce que le jeu permet d atteindre', () => {
  for (const [prefix, max] of Object.entries(PLAFONDS)) {
    const ns = paliers(prefix)
    assert.ok(ns.every((n, i) => i === 0 || n > ns[i - 1]), `${prefix} n est pas croissant`)
    assert.ok(ns.at(-1) <= max, `${prefix} monte à ${ns.at(-1)}, plafond ${max}`)
  }
})

test('le dernier palier de chaque tier s achète avec l or de la zone 35', () => {
  const bourse = zoneAt(35).boss.gold * 1000
  for (const id of ['paysan', 'soldat', 'chevalier', 'champion']) {
    const dernier = paliers(`troupe-${id}`).at(-1)
    assert.ok(unitCost(TROOPS[id].baseCost, dernier - 1) < bourse, `${id} ×${dernier} hors de portée`)
  }
})

test('les succès de profondeur demandent le boss de la zone, pas seulement d y entrer', () => {
  assert.equal(achievementById('profondeur-2').desc, 'Vaincre le boss de la zone 2')
})

test('le Grand Œuvre réclame aussi le Grand Coffre', () => {
  const oeuvre = ACHIEVEMENTS.find(a => a.id === 'arbre-complet')
  assert.equal(oeuvre.test({ treeNodes: TREE.length - 1 }), false)
  assert.equal(oeuvre.test({ treeNodes: TREE.length }), true)
})

const RECENTS = {
  'air-de-famille': { familleEveillee: 1 },
  'familles-completes-1': { famillesCompletes: 1 },
  'familles-completes-4': { famillesCompletes: 4 },
  'troupes-legendaires-1': { troupesLegendaires: 1 },
  'troupes-legendaires-5': { troupesLegendaires: 5 },
  'toutes-sortes': { sortesReliques: 24 },
  'premiere-mythique': { mythiques: 1 },
  'quatre-mythiques': { mythiquesPortees: 4 },
  'coup-de-maitre': { exploits: ['forge-max'] },
  'legende-vivante': { legendaireAuSommet: 1 },
  'pouvoir-jacquerie': { exploits: ['pouvoir:jacquerie'] },
  'pouvoir-lances': { exploits: ['pouvoir:lances'] },
  'pouvoir-charge': { exploits: ['pouvoir:charge'] },
  'pouvoir-geant': { exploits: ['pouvoir:geant'] },
  'pouvoir-jugement': { exploits: ['pouvoir:jugement'] },
  'depart-choisi': { departAchete: true },
  'dragon-eclos': { dragonAchete: true },
  'grand-dragon': { dragonNiveau: 25 },
  sacre: { sacre: true },
  'depart-lointain': { departZone: 30 },
  'croisade-lointaine': { exploits: ['croisade-lointaine'] },
  redistribution: { exploits: ['redistribution'] },
  'armee-comptee': { exploits: ['regle:armee'] },
  sablier: { exploits: ['regle:sablier'] },
  'oiseau-lache': { exploits: ['oiseau-lache'] },
  'oeil-de-lynx': { tirRecord: 2000 },
  'premier-sceau': { sceauxGagnes: 1 },
  'sceaux-en-or': { sceauxEnOr: 3 },
}

test('each recent achievement unlocks on its own condition, all common', () => {
  assert.equal(Object.keys(RECENTS).length, 28)
  for (const [id, snapshot] of Object.entries(RECENTS)) {
    assert.equal(achievementById(id).rarity, 'commun', id)
    assert.ok(newlyUnlocked(snapshot, []).includes(id), id)
  }
})

test('recent thresholds do not unlock one short', () => {
  const short = { famillesCompletes: 3, troupesLegendaires: 4, sortesReliques: 23, mythiquesPortees: 3, departZone: 29, tirRecord: 1999, sceauxEnOr: 2 }
  const gained = newlyUnlocked(short, [])
  for (const id of ['familles-completes-4', 'troupes-legendaires-5', 'toutes-sortes', 'quatre-mythiques', 'depart-lointain', 'oeil-de-lynx', 'sceaux-en-or']) {
    assert.ok(!gained.includes(id), id)
  }
})
