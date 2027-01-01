// Succès — 200+ jalons, chacun porteur d'une rareté et d'un multiplicateur léger.
//
// Deux partis pris structurants :
//
// 1. GÉNÉRÉS PAR FAMILLES, pas écrits un par un. Deux cents entrées à la main
//    dérivent au premier changement d'équilibrage. Une famille déclare un
//    compteur, une échelle de paliers et une stat ; les succès en tombent. On
//    ajoute un palier, pas une ligne de catalogue.
//
// 2. PRÉDICATS PURS sur un instantané d'état. Aucun compteur parallèle propre
//    aux succès : ils lisent ce que le jeu tient déjà. Seuls les ids obtenus
//    sont persistés.
//
// Les multiplicateurs sont VOLONTAIREMENT minuscules (×1,002 à ×1,02). Deux
// cents bonus qui s'empilent, même petits, déplacent la courbe : le total est
// borné par un test et mesuré au simulateur, pas laissé à l'intuition.

import { formatNumber } from './format.js'
import { TROOP_ORDER } from './content.js'
import { TREE } from './tree.js'
import { dragonSize } from './dragon.js'
import { RELIQUES } from './reliques.js'
import { TROOP_LEGENDS } from './legende-troupes.js'
import { FORGE_DUN_COUP } from './exploits.js'
import { BIOMES } from './biomes.js'

// Raretés : on prolonge l'échelle des reliques (commun / rare / légendaire)
// d'un cran, parce que 200 succès demandent plus de granularité au sommet que
// 24 reliques.
export const ACHIEVEMENT_RARITIES = {
  commun:     { label: 'Commun',     color: '#9aa0a6', mult: 1.002 },
  rare:       { label: 'Rare',       color: '#4ea1ff', mult: 1.005 },
  legendaire: { label: 'Légendaire', color: '#d4af37', mult: 1.01 },
  mythique:   { label: 'Mythique',   color: '#b14cff', mult: 1.02 },
}

// Les quatre stats que les succès peuvent majorer — les mêmes que le Panthéon,
// pour que le joueur n'ait pas un cinquième vocabulaire à apprendre.
export const ACHIEVEMENT_STATS = ['dmgMult', 'goldMult', 'relicMult', 'gloireMult']

// Rareté déduite de la position dans la famille : les premiers paliers sont
// communs, le dernier tiers est légendaire, l'ultime est mythique.
function rarityAt(index, total) {
  const r = index / Math.max(1, total - 1)
  if (index === total - 1 && total >= 8) return 'mythique'
  if (r >= 0.66) return 'legendaire'
  if (r >= 0.33) return 'rare'
  return 'commun'
}

// Une famille = un compteur, une échelle, une stat. `read` extrait la valeur de
// l'instantané ; `label` compose l'intitulé du palier.
function family({ prefix, sprite, stat, read, label, desc, thresholds, keys = thresholds, passive = false, rarity }) {
  return thresholds.map((n, i) => ({
    id: `${prefix}-${keys[i]}`,
    sprite,
    name: label(n),
    desc: desc(n),
    rarity: rarity ?? rarityAt(i, thresholds.length),
    stat,
    test: s => read(s) >= n,
    family: prefix,
    passive,
    short: label(n).replace(fr(n), formatNumber(n)),
    progress: s => ({ current: read(s), target: n }),
  }))
}

export const STAT_LABELS = { dmgMult: 'dégâts', goldMult: 'or', relicMult: 'reliques', gloireMult: 'Gloire' }

const fr = n => Math.floor(n).toLocaleString('fr-FR').replace(/ | /g, ' ')
const accord = (n, mots) => `${fr(n)} ${n > 1 ? mots : mots.replace(/(s|(?<=eau)x)\b/g, '')}`
const troop = (id, nom, sprite) => family({
  prefix: `troupe-${id}`, sprite, stat: 'dmgMult',
  read: s => s.counts[id] ?? 0,
  label: n => `${nom} ×${fr(n)}`,
  desc: n => `Avoir ${fr(n)} ${nom.toLowerCase()}s en même temps`,
  keys: TROOP_KEYS,
  thresholds: TROOP_STEPS,
})

const TROOP_KEYS = [10, 50, 150, 400, 1000, 2500, 6000, 15000]
const TROOP_STEPS = [10, 25, 50, 100, 150, 225, 300, 400]

// --- Les familles ------------------------------------------------------------
const FAMILIES = [
  ...troop('paysan', 'Paysan', '🌾'),
  ...troop('soldat', 'Soldat', '⚔️'),
  ...troop('chevalier', 'Chevalier', '🐎'),
  ...troop('champion', 'Champion', '🛡️'),

  ...family({
    prefix: 'profondeur', sprite: '🗺️', stat: 'dmgMult',
    read: s => s.deepestEver,
    label: n => `Zone ${n}`,
    desc: n => `Vaincre le boss de la zone ${n}`,
    keys: [2, 3, 5, 7, 10, 13, 16, 20, 25, 30, 40, 50, 65, 80, 100, 125, 150, 200, 250, 300],
    thresholds: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 17, 20, 23, 27, 32, 40, 50],
  }),
  ...family({
    prefix: 'boss', sprite: '💀', stat: 'dmgMult', passive: true,
    read: s => s.bossKills,
    label: n => `${fr(n)} boss`,
    desc: n => `Terrasser ${fr(n)} boss`,
    keys: [1, 5, 20, 60, 150, 400, 1000, 2500, 6000, 15000, 40000, 100000],
    thresholds: [1, 3, 6, 12, 25, 50, 100, 200, 400, 700, 1200, 2000],
  }),
  ...family({
    prefix: 'vagues', sprite: '🌊', stat: 'goldMult', passive: true,
    read: s => s.wavesTotal,
    label: n => `${fr(n)} vagues`,
    desc: n => `Vaincre ${fr(n)} vagues au total`,
    keys: [25, 100, 400, 1200, 4000, 12000, 35000, 100000, 300000, 1e6, 3e6, 1e7],
    thresholds: [10, 30, 100, 250, 600, 1200, 2500, 4500, 8000, 13000, 20000, 30000],
  }),
  ...family({
    prefix: 'crit', sprite: '💥', stat: 'dmgMult', passive: true,
    read: s => s.critCount,
    label: n => `${fr(n)} critiques`,
    desc: n => `Placer ${fr(n)} coups critiques`,
    keys: [10, 100, 500, 2000, 8000, 25000, 80000, 250000, 750000, 2e6, 6e6, 2e7],
    thresholds: [10, 50, 200, 600, 1500, 4000, 10000, 25000, 50000, 100000, 180000, 300000],
  }),
  ...family({
    prefix: 'actifs', sprite: '📯', stat: 'dmgMult',
    read: s => s.activesCast,
    label: n => `${fr(n)} compétences lancées`,
    desc: n => `Lancer ${fr(n)} compétences`,
    keys: [5, 25, 100, 400, 1200, 3500, 10000, 30000, 90000, 250000, 700000, 2e6],
    thresholds: [5, 15, 30, 60, 120, 220, 350, 550, 850, 1300, 2000, 3000],
  }),

  ...family({
    prefix: 'reliques', sprite: '💎', stat: 'relicMult', passive: true,
    read: s => s.relicsFound,
    label: n => accord(n, 'reliques'),
    desc: n => `Trouver ${accord(n, 'reliques')}`,
    keys: [1, 5, 20, 60, 150, 400, 1000, 2500, 6000, 15000, 40000, 100000],
    thresholds: [1, 5, 15, 30, 60, 120, 250, 500, 900, 1500, 2200, 3000],
  }),
  ...family({
    prefix: 'legendaires', sprite: '🌟', stat: 'relicMult', passive: true,
    read: s => s.legendaryFound,
    label: n => accord(n, 'légendaires'),
    desc: n => `Trouver ${accord(n, 'reliques légendaires')}`,
    keys: [1, 5, 20, 60, 150, 400, 1000, 3000],
    thresholds: [1, 3, 8, 20, 45, 90, 180, 350],
  }),
  ...family({
    prefix: 'forge', sprite: '🔨', stat: 'relicMult',
    read: s => s.forgeCount,
    label: n => accord(n, 'forges'),
    desc: n => `Forger ${fr(n)} fois une relique`,
    keys: [1, 5, 20, 60, 150, 400, 1000, 3000],
    thresholds: [1, 3, 6, 10, 20, 35, 60, 100],
  }),
  ...family({
    prefix: 'fusion', sprite: '⚗️', stat: 'relicMult',
    read: s => s.fuseCount,
    label: n => accord(n, 'fusions'),
    desc: n => `Fusionner ${fr(n)} fois des reliques`,
    keys: [1, 5, 20, 60, 150, 400, 1000, 3000],
    thresholds: [1, 3, 6, 10, 20, 35, 60, 100],
  }),

  ...family({
    prefix: 'or', sprite: '🪙', stat: 'goldMult', passive: true,
    read: s => s.goldTotal,
    label: n => `${formatNumber(n)} or amassés`,
    desc: n => `Amasser ${formatNumber(n)} or au total`,
    thresholds: [1000, 25000, 5e5, 1e7, 2e8, 5e9, 1e11, 2e12, 5e13, 1e15, 2e16, 5e17, 1e19, 1e21],
  }),

  ...family({
    prefix: 'croisade', sprite: '⚔', stat: 'gloireMult',
    read: s => s.prestigeCount,
    label: n => accord(n, 'Croisades'),
    desc: n => `Partir en Croisade ${fr(n)} fois`,
    keys: [1, 3, 10, 25, 60, 150, 350, 800, 2000, 5000, 12000, 30000],
    thresholds: [1, 2, 3, 5, 7, 9, 12, 16, 20, 25, 32, 40],
  }),
  ...family({
    prefix: 'legende', sprite: '✨', stat: 'gloireMult',
    read: s => s.legendeCount,
    label: n => accord(n, 'Légendes'),
    desc: n => `Entrer dans la Légende ${fr(n)} fois`,
    keys: [1, 3, 8, 20, 50, 120, 300, 750, 2000, 5000],
    thresholds: [1, 2, 3, 4, 5, 6, 7, 8, 10, 12],
  }),
  ...family({
    prefix: 'arbre', sprite: '🏰', stat: 'gloireMult',
    read: s => s.treeNodes,
    label: n => accord(n, 'nœuds'),
    desc: n => `Posséder ${accord(n, 'nœuds')} de l'Arbre en même temps`,
    keys: [1, 5, 12, 22, 32, 42, 48, 50],
    thresholds: [1, 5, 12, 22, 32, 42, 52, 58],
  }),
  ...family({
    prefix: 'pantheon', sprite: '🗿', stat: 'gloireMult',
    read: s => s.pantheonSpent,
    label: n => accord(n, 'points de Légende'),
    desc: n => `Placer ${accord(n, 'points')} dans le Panthéon`,
    keys: [1, 10, 40, 120, 350, 1000, 3000, 9000, 27000, 80000],
    thresholds: [1, 4, 10, 20, 35, 55, 80, 120, 180, 250],
  }),
  ...family({
    prefix: 'ameliorations', sprite: '⚒', stat: 'goldMult',
    read: s => s.upgradeLevels,
    label: n => accord(n, 'améliorations'),
    desc: n => `Acheter ${accord(n, 'niveaux')} d'amélioration de troupe`,
    keys: [1, 5, 15, 35, 70, 130, 220, 350],
    thresholds: [1, 5, 10, 18, 26, 36, 48, 60],
  }),
  ...family({
    prefix: 'familles-completes', sprite: '🪺', stat: 'relicMult', rarity: 'commun',
    read: s => s.famillesCompletes,
    label: n => accord(n, 'familles au complet'),
    desc: n => `Porter au complet ${accord(n, 'familles')} de reliques`,
    thresholds: [1, 4],
  }),
  ...family({
    prefix: 'troupes-legendaires', sprite: '🎇', stat: 'goldMult', rarity: 'commun',
    read: s => s.troupesLegendaires,
    label: n => accord(n, 'troupes légendaires'),
    desc: n => `Posséder ${accord(n, 'troupes légendaires')}`,
    thresholds: [1, 5],
  }),
]

// --- Succès uniques ----------------------------------------------------------
// Ceux qui ne sont pas un palier sur une échelle : ils récompensent un ÉTAT
// particulier, pas une quantité.
const UNIQUES = [
  { id: 'armee-complete', sprite: '🎖️', name: 'Armée complète', rarity: 'rare', stat: 'dmgMult',
    desc: 'Avoir les cinq troupes en même temps',
    test: s => TROOP_ORDER.every(t => (s.counts[t] ?? 0) > 0) },
  { id: 'quatre-slots', sprite: '🧿', name: 'Paré pour la guerre', rarity: 'commun', stat: 'relicMult',
    desc: 'Avoir les quatre emplacements de relique remplis',
    test: s => s.equippedCount >= 4 },
  { id: 'relique-max', sprite: '⚒️', name: 'Chef-d\'œuvre', rarity: 'legendaire', stat: 'relicMult',
    desc: 'Forger une relique jusqu\'au plafond du moment',
    test: s => s.maxForged >= 1 },
  { id: 'arbre-complet', sprite: '👑', name: 'Grand Œuvre', rarity: 'mythique', stat: 'gloireMult',
    desc: 'Acheter l\'Arbre de Gloire en entier',
    test: s => s.treeNodes >= TREE.length },
  { id: 'panthéon-equilibre', sprite: '⚖️', name: 'Équilibriste', rarity: 'legendaire', stat: 'gloireMult',
    desc: 'Avoir au moins 10 niveaux dans chacune des quatre voies du Panthéon',
    test: s => s.pantheonMin >= 10 },
  { id: 'panthéon-focus', sprite: '🎯', name: 'Monomaniaque', rarity: 'legendaire', stat: 'dmgMult',
    desc: 'Avoir 100 niveaux dans une seule voie du Panthéon',
    test: s => s.pantheonMax >= 100 },
  { id: 'tous-biomes', sprite: '🌍', name: 'Grand Voyageur', rarity: 'mythique', stat: 'goldMult',
    desc: `Avoir joué les ${BIOMES.length} biomes`,
    test: s => s.biomesSeen >= BIOMES.length },
  { id: 'neant', sprite: '🕳️', name: 'Les mains vides', rarity: 'legendaire', stat: 'goldMult',
    desc: 'Partir en Croisade depuis le Néant',
    test: s => s.neantCrusades >= 1 },
  { id: 'sans-arbre', sprite: '🌱', name: 'À la loyale', rarity: 'legendaire', stat: 'dmgMult',
    desc: 'Vaincre le boss de la zone 10 sans aucun nœud d\'Arbre',
    test: s => s.deepestNoTree >= 10 },
  { id: 'air-de-famille', sprite: '👪', name: 'Un air de famille', rarity: 'commun', stat: 'relicMult',
    desc: 'Porter deux reliques d\'une même famille',
    test: s => s.familleEveillee >= 1 },
  { id: 'toutes-sortes', sprite: '🗃️', name: 'Cabinet de curiosités', rarity: 'commun', stat: 'relicMult',
    desc: `Trouver les ${Object.keys(RELIQUES).length} sortes de reliques`,
    test: s => s.sortesReliques >= Object.keys(RELIQUES).length },
  { id: 'premiere-mythique', sprite: '🟣', name: 'Première mythique', rarity: 'commun', stat: 'relicMult',
    desc: 'Posséder une relique mythique',
    test: s => s.mythiques >= 1 },
  { id: 'quatre-mythiques', sprite: '🔮', name: 'Les quatre pouvoirs', rarity: 'commun', stat: 'relicMult',
    desc: 'Porter quatre reliques mythiques en même temps',
    test: s => s.mythiquesPortees >= 4 },
  { id: 'coup-de-maitre', sprite: '⏫', name: 'Coup de maître', rarity: 'commun', stat: 'relicMult',
    desc: `Gagner ${FORGE_DUN_COUP} niveaux de forge d'un coup avec « Max »`,
    test: s => s.exploits.includes('forge-max') },
  { id: 'legende-vivante', sprite: '🌠', name: 'Légende vivante', rarity: 'commun', stat: 'goldMult',
    desc: 'Mener une troupe légendaire à sa 4ᵉ étoile',
    test: s => s.legendaireAuSommet >= 1 },
  { id: 'pouvoir-jacquerie', sprite: '🔥', name: TROOP_LEGENDS.find(l => l.id === 'jacquerie').name, rarity: 'commun', stat: 'goldMult',
    desc: 'Voir les fourches piétiner une vague',
    test: s => s.exploits.includes('pouvoir:jacquerie') },
  { id: 'pouvoir-lances', sprite: '☄️', name: TROOP_LEGENDS.find(l => l.id === 'lances').name, rarity: 'commun', stat: 'dmgMult',
    desc: 'Voir les lances tomber sur un boss',
    test: s => s.exploits.includes('pouvoir:lances') },
  { id: 'pouvoir-charge', sprite: '🏇', name: TROOP_LEGENDS.find(l => l.id === 'charge').name, rarity: 'commun', stat: 'dmgMult',
    desc: 'Voir les chevaliers charger à l\'entrée d\'une zone',
    test: s => s.exploits.includes('pouvoir:charge') },
  { id: 'pouvoir-geant', sprite: '🗼', name: TROOP_LEGENDS.find(l => l.id === 'geant').name, rarity: 'commun', stat: 'dmgMult',
    desc: 'Voir le champion grandir face à un boss',
    test: s => s.exploits.includes('pouvoir:geant') },
  { id: 'pouvoir-jugement', sprite: '🌤️', name: TROOP_LEGENDS.find(l => l.id === 'jugement').name, rarity: 'commun', stat: 'dmgMult',
    desc: 'Voir le ciel s\'ouvrir quand le sablier se vide',
    test: s => s.exploits.includes('pouvoir:jugement') },
  { id: 'depart-choisi', sprite: '🧭', name: 'Par le raccourci', rarity: 'commun', stat: 'gloireMult',
    desc: 'Acheter le départ choisi',
    test: s => s.departAchete },
  { id: 'depart-lointain', sprite: '⛺', name: 'Parti de loin', rarity: 'commun', stat: 'gloireMult',
    desc: 'Commencer à la zone 30 ou plus avec le départ choisi',
    test: s => s.departZone >= 30 },
  { id: 'croisade-lointaine', sprite: '🏔️', name: 'Croisé des profondeurs', rarity: 'commun', stat: 'gloireMult',
    desc: 'Partir en Croisade après un départ à la zone 30 ou plus',
    test: s => s.exploits.includes('croisade-lointaine') },
  { id: 'dragon-eclos', sprite: '🥚', name: 'L\'œuf de feu', rarity: 'commun', stat: 'dmgMult',
    desc: 'Débloquer le Dragon',
    test: s => s.dragonAchete },
  { id: 'grand-dragon', sprite: '🐉', name: 'Il touche les nuages', rarity: 'commun', stat: 'dmgMult',
    desc: 'Faire grandir le Dragon jusqu\'au grand dragon',
    test: s => dragonSize(s.dragonBoss)?.id === 'grand' },
  { id: 'dragon-cavalier', sprite: '🤠', name: 'En selle !', rarity: 'commun', stat: 'goldMult',
    desc: 'Asseoir une troupe sur le dos du Dragon',
    test: s => !!s.dragonCavalier },
  { id: 'sacre', sprite: '⚜️', name: 'Tête couronnée', rarity: 'commun', stat: 'gloireMult',
    desc: 'Acheter le Sacre',
    test: s => s.sacre },
  { id: 'redistribution', sprite: '🔄', name: 'Changer d\'avis', rarity: 'commun', stat: 'gloireMult',
    desc: 'Redistribuer les points du Panthéon',
    test: s => s.exploits.includes('redistribution') },
  { id: 'armee-comptee', sprite: '🧮', name: 'Chaque place compte', rarity: 'commun', stat: 'goldMult',
    desc: 'Vaincre le boss d\'une zone de l\'armée comptée',
    test: s => s.exploits.includes('regle:armee') },
  { id: 'sablier', sprite: '⌛', name: 'Avant le dernier grain', rarity: 'commun', stat: 'goldMult',
    desc: 'Vaincre le boss d\'une zone du sablier',
    test: s => s.exploits.includes('regle:sablier') },
  { id: 'oiseau-lache', sprite: '🕊️', name: 'Prends ton envol', rarity: 'commun', stat: 'gloireMult',
    desc: 'Lâcher un oiseau gardé sur la bannière',
    test: s => s.exploits.includes('oiseau-lache') },
  { id: 'oeil-de-lynx', sprite: '🏹', name: 'Œil de lynx', rarity: 'commun', stat: 'goldMult',
    desc: `Marquer ${fr(2000)} points au Pas de tir`,
    test: s => s.tirRecord >= 2000 },
  { id: 'premier-sceau', sprite: '🕯️', name: 'Parole tenue', rarity: 'commun', stat: 'gloireMult',
    desc: 'Gagner un Sceau de Serment',
    test: s => s.sceauxGagnes >= 1 },
  { id: 'sceaux-en-or', sprite: '🏆', name: 'Trois fois parole', rarity: 'commun', stat: 'gloireMult',
    desc: 'Gagner les trois Sceaux en or',
    test: s => s.sceauxEnOr >= 3 },
]

export const ACHIEVEMENTS = [...FAMILIES, ...UNIQUES]

const byId = Object.fromEntries(ACHIEVEMENTS.map(a => [a.id, a]))

export function achievementById(id) {
  return byId[id] ?? null
}

// Instantané par défaut : un champ absent ne débloque rien et ne plante rien.
const EMPTY = {
  counts: {}, deepestEver: 0, bossKills: 0, wavesTotal: 0, critCount: 0, activesCast: 0,
  relicsFound: 0, legendaryFound: 0, forgeCount: 0, fuseCount: 0, maxForged: 0,
  equippedCount: 0, goldTotal: 0, prestigeCount: 0, legendeCount: 0, treeNodes: 0,
  pantheonSpent: 0, pantheonMin: 0, pantheonMax: 0, biomesSeen: 0, neantCrusades: 0,
  upgradeLevels: 0,
  deepestNoTree: 0,
  exploits: [], familleEveillee: 0, famillesCompletes: 0, sortesReliques: 0, mythiques: 0, mythiquesPortees: 0,
  troupesLegendaires: 0, legendaireAuSommet: 0, departAchete: false, departZone: 0, tirRecord: 0, sacre: false,
  sceauxGagnes: 0, sceauxEnOr: 0, dragonAchete: false, dragonBoss: 0, dragonCavalier: null,
}

export function normalizeSnapshot(snapshot) {
  return { ...EMPTY, ...snapshot, counts: { ...EMPTY.counts, ...(snapshot?.counts ?? {}) } }
}

export function newlyUnlocked(snapshot = {}, already = []) {
  const s = normalizeSnapshot(snapshot)
  const owned = new Set(already)
  const out = []
  for (const a of ACHIEVEMENTS) {
    if (owned.has(a.id)) continue
    let ok = false
    try { ok = !!a.test(s) } catch (_) { ok = false }
    if (ok) out.push(a.id)
  }
  return out
}

// Effets agrégés. Multiplicatifs, comme tout le reste du jeu.
export function achievementEffects(already = []) {
  const out = { dmgMult: 1, goldMult: 1, relicMult: 1, gloireMult: 1 }
  for (const id of already) {
    const a = byId[id]
    if (!a) continue
    out[a.stat] *= ACHIEVEMENT_RARITIES[a.rarity].mult
  }
  return out
}

export function progress(already = []) {
  const owned = new Set(already.filter(id => byId[id]))
  return { done: owned.size, total: ACHIEVEMENTS.length }
}

export function sanitizeAchievements(raw) {
  if (!Array.isArray(raw)) return []
  return [...new Set(raw.filter(id => typeof id === 'string' && byId[id]))]
}
