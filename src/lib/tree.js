import { TICK_MS } from './combat.js'
import { TROOPS } from './content.js'
import { ELANS } from './elan.js'
import { formatNumber, pct, seconds } from './format.js'
import { rarityWeights } from './prestige.js'
import { BASE_INVENTORY_CAP } from './reliques.js'
import { CHARGE_MS, FANFARE_FIGHT_MS } from './wonders.js'

const RIPOSTE_TICKS = 4
const FANFARE_TICKS = 2
const SURGE_PCT = 50
const CHARGE_BONUS = 3
const REAP_PCT = 25
const START_GOLD = 5000
const RALLIES = 20
const LIBERES = 30

const legendaryOdds = level => pct(rarityWeights(level).legendaire)
const providence = level => `Reliques plus rares d'un cran (légendaires : ${legendaryOdds(level - 1)} → ${legendaryOdds(level)} sans autre bonus)`

export const BRANCHES = [
  { id: 'guerre',   name: 'Guerre',   sprite: '⚔',  color: '#c41e3a', desc: 'Frapper plus fort' },
  { id: 'fortune',  name: 'Fortune',  sprite: '🪙', color: '#d4af37', desc: "Gagner plus d'or" },
  { id: 'reliques', name: 'Reliques', sprite: '💎', color: '#4ea1ff', desc: 'Meilleur butin' },
  { id: 'croisade', name: 'Croisade', sprite: '🏆', color: '#b87333', desc: 'Croisades plus rentables' },
]

export const TIER_COSTS = [5, 12, 25, 45, 75, 120, 190, 300, 480, 750]
export const WONDER_COSTS = [45, 75, 75]
export const WONDER_NAME = 'Merveilles'
export const MAX_DEPTH = TIER_COSTS.length - 1

// Grille de rendu : écartement des branches, et des deux voies autour de leur axe.
const BRANCH_X = [-3, -1, 1, 3]
const LIMB_SPREAD = 0.62

const ROOT = {
  id: 'racine',
  name: 'Cierge de Croisade',
  desc: '+10\u202f% dégâts',
  sprite: '🕯️',
  effect: { dmgPct: 10 },
  keystone: true,
}

// Le Champion est un tier de troupe, donc du contenu : il pend directement à la
// racine et reste accessible quelle que soit la spécialisation choisie. L'avoir
// mis en clé de voûte de la branche Guerre le rendait inatteignable pour trois
// joueurs sur quatre.
const CHAMPION = {
  id: 'champion',
  name: 'Adoubement du Champion',
  desc: 'Débloque la troupe Champion',
  sprite: '🛡️',
  effect: { unlockChampion: true },
}

const COMMON_NODES = [
  {
    id: 'intendant',
    name: 'Intendant de l\'Ost',
    desc: 'Débloque le recrutement automatique',
    sprite: '📯',
    effect: { autoRecruit: true },
    depth: 3, x: 4, y: 3, requires: [ROOT.id],
  },
  {
    id: 'chatiment',
    name: 'Foudre du Ciel',
    desc: 'Débloque la compétence Châtiment',
    sprite: '⚡',
    effect: { unlockActive: 'chatiment' },
    depth: 5, x: 0, y: 5, requires: [CHAMPION.id],
  },
  {
    id: 'paladin',
    name: 'Ordre des Paladins',
    desc: 'Débloque la troupe Paladin',
    sprite: '🌟',
    effect: { unlockTroop: 'paladin' },
    depth: 8, x: 0, y: 8, requires: ['chatiment'],
  },
  {
    id: 'grand-coffre',
    name: 'Grand Coffre',
    desc: 'Le sac tient 90 reliques',
    sprite: '📦',
    effect: { invTient: 90 },
    depth: 9, x: 4, y: 6, requires: ['intendant'],
    horsSerment: true,
  },
]

const BRANCH_SPECS = {
  guerre: {
    trunk: [
      { name: 'Fureur', desc: '+15\u202f% dégâts', sprite: '🔥', effect: { dmgPct: 15 } },
      { name: 'Fauchage', desc: `Un coup fatal déborde sur le suivant (pas les boss), jusqu'à ${pct(REAP_PCT)} de ses PV. +${pct(25)} dégâts`, sprite: '🌾', effect: { reapPct: REAP_PCT, dmgPct: 25 } },
    ],
    limbs: [
      {
        id: 'lame', name: 'Voie de la Lame',
        nodes: [
          { name: 'Lame Affûtée', desc: '+25\u202f% dégâts', sprite: '🗡️', effect: { dmgPct: 25 } },
          { name: 'Rage du Berserk', desc: '+30\u202f% dégâts', sprite: '🐻', effect: { dmgPct: 30 } },
          { name: 'Acharnement', desc: "L'armée s'enrage sur un ennemi qui tient bon : jusqu'à +4\u202f% dégâts", sprite: '👹', effect: { ragePct: 4 } },
        ],
      },
      {
        // La Voie du Cor est devenue la Voie de la Précision (US 25) : l'Arbre
        // n'avait AUCUN levier sur les critiques, alors qu'ils sont au cœur du
        // combat depuis US 22 et des rôles depuis US 24. Les cooldowns d'actifs
        // restent ici — c'est la voie « technique » de la branche Guerre.
        id: 'precision', name: 'Voie de la Précision',
        nodes: [
          { name: 'Précision', desc: '+5 pts de critique', sprite: '🎯', effect: { critChancePts: 5 } },
          { name: 'Souffle Court', desc: '−15\u202f% de recharge des compétences', sprite: '💨', effect: { cooldownPct: 15 } },
          { name: 'Œil Aiguisé', desc: '+7 pts de critique', sprite: '👁️', effect: { critChancePts: 7 } },
          { name: 'Coup Fatal', desc: '+1 au multiplicateur de critique', sprite: '💀', effect: { critMultBonus: 1 } },
        ],
      },
    ],
    wonders: [
      { name: 'Riposte', desc: `La faille d'un boss reste ouverte ${seconds(RIPOSTE_TICKS * TICK_MS)} de plus`, sprite: '💥', effect: { breachTicks: RIPOSTE_TICKS } },
      { name: 'Embrasement', desc: 'Deux compétences actives ensemble : +10\u202f% dégâts', sprite: '☄️', effect: { blazePct: 10 } },
      { name: 'Grande Charge', desc: `Toutes les ${seconds(CHARGE_MS)}, un coup de l'armée frappe ${1 + CHARGE_BONUS} fois plus fort`, sprite: '🐎', effect: { chargeBonus: CHARGE_BONUS } },
    ],
    caps: {
      lame: { name: 'Croisade Sanglante', desc: 'Dégâts ×2,2', sprite: '🩸', effect: { dmgMult: 2.2 } },
      precision: { name: 'Coup de Grâce', desc: '+1 au multiplicateur de critique', sprite: '☠️', effect: { critMultBonus: 1 } },
    },
  },

  fortune: {
    trunk: [
      { name: "Ennemi d'or", desc: "Un ennemi sur vingt est en or et vaut 3 fois son prix. +10\u202f% d'or", sprite: '✨', effect: { goldenMult: 3, goldPct: 10 } },
      { name: 'Butin', desc: "+20\u202f% d'or", sprite: '💰', effect: { goldPct: 20 } },
    ],
    limbs: [
      {
        id: 'pillage', name: 'Voie du Pillage',
        nodes: [
          { name: 'Razzia', desc: "+25\u202f% d'or", sprite: '🏴‍☠️', effect: { goldPct: 25 } },
          { name: 'Mise à Sac', desc: "+30\u202f% d'or", sprite: '🎒', effect: { goldPct: 30 } },
          { name: 'Rançon', desc: "+40\u202f% d'or", sprite: '🗝️', effect: { goldPct: 40 } },
        ],
      },
      {
        id: 'intendance', name: "Voie de l'Intendance",
        nodes: [
          { name: 'Intendance I', desc: '−5\u202f% coût de recrutement', sprite: '🥖', effect: { costPct: 5 } },
          { name: 'Intendance II', desc: '−8\u202f% coût de recrutement', sprite: '🧺', effect: { costPct: 8 } },
          { name: 'Forge Rentable', desc: '+100\u202f% or de la fonte', sprite: '⚒️', effect: { meltPct: 100 } },
          { name: 'Intendance III', desc: '−12\u202f% coût de recrutement', sprite: '🐄', effect: { costPct: 12 } },
        ],
      },
    ],
    wonders: [
      { name: 'Appeau', desc: 'Les visiteurs reviennent 30\u202f% plus vite', sprite: '🪶', effect: { lurePct: 30 } },
      { name: 'Coffre du boss', desc: "Les boss donnent 1,25 fois plus d'or", sprite: '🎁', effect: { bossGoldMult: 1.25 } },
      { name: 'Filon', desc: "Un second ennemi d'or suit toujours le premier", sprite: '⛏️', effect: { goldenVein: 1 } },
    ],
    caps: {
      pillage: { name: 'Avarice', desc: 'Or ×2', sprite: '🐲', effect: { goldMult: 2 } },
      intendance: { name: 'Trésor de Guerre', desc: `${formatNumber(START_GOLD)} or au début de chaque Croisade`, sprite: '🧰', effect: { startGold: START_GOLD } },
    },
  },

  reliques: {
    trunk: [
      // Effet de PREMIER ordre en tête de branche : mesuré, un tronc qui n'achetait
      // que des multiplicateurs sur les effets de reliques (+20% d'un bonus déjà
      // petit) laissait la branche 19% derrière Guerre à tous les horizons. Doubler
      // le butin agit sur la quantité, pas sur un pourcentage de pourcentage.
      { name: 'Aubaine', desc: '+1 relique par boss', sprite: '🍀', effect: { relicDrops: 1 } },
      { name: 'Bénédiction I', desc: '+20\u202f% aux effets des reliques', sprite: '🙏', effect: { relicPct: 20 } },
    ],
    limbs: [
      {
        id: 'chance', name: 'Voie de la Chance',
        nodes: [
          { name: 'Providence I', desc: providence(1), sprite: '🔮', effect: { qualityLevel: 1 } },
          { name: 'Bénédiction II', desc: '+25\u202f% aux effets des reliques', sprite: '🕊️', effect: { relicPct: 25 } },
          { name: 'Providence II', desc: providence(2), sprite: '🌈', effect: { qualityLevel: 1 } },
          { name: 'Main Chanceuse', desc: '+6 pts de critique', sprite: '🎲', effect: { critChancePts: 6 } },
        ],
      },
      {
        id: 'reliquaire', name: 'Voie du Reliquaire',
        nodes: [
          { name: 'Sacoche', desc: '+10 places de reliques', sprite: '👝', effect: { invCap: 10 } },
          { name: 'Grande Sacoche', desc: '+20 places de reliques', sprite: '🧳', effect: { invCap: 20 } },
          { name: 'Onction', desc: '+25\u202f% aux effets des reliques', sprite: '🏺', effect: { relicPct: 25 } },
        ],
      },
    ],
    wonders: [
      { name: 'Halo', desc: 'Chaque relique portée : +1\u202f% dégâts, une légendaire compte double', sprite: '💫', effect: { haloPct: 1 } },
      { name: 'Éclat', desc: 'Une relique lâchée par un boss recharge toutes les compétences', sprite: '🌠', effect: { refreshActives: true } },
      { name: 'Éveil', desc: 'Chaque relique portée retire 1\u202f% des PV des boss', sprite: '🧿', effect: { awakenPct: 1 } },
    ],
    caps: {
      chance: { name: 'Élu du Ciel', desc: 'Effets des reliques ×1,6', sprite: '😇', effect: { relicMult: 1.6 } },
      reliquaire: { name: 'Grand Reliquaire', desc: '+50\u202f% aux effets des reliques', sprite: '⛪', effect: { relicPct: 50 } },
    },
  },

  croisade: {
    trunk: [
      { name: 'Gloire I', desc: '+10\u202f% de Gloire gagnée', sprite: '🏅', effect: { gloirePct: 10 } },
      { name: 'Exploit', desc: '+10\u202f% de Gloire gagnée. Chaque boss vaincu dans la Croisade : +0,5\u202f% de plus', sprite: '🏆', effect: { gloirePct: 10, featPct: 0.5 } },
    ],
    limbs: [
      {
        id: 'gloire', name: 'Voie de la Gloire',
        nodes: [
          { name: 'Gloire II', desc: '+20\u202f% de Gloire gagnée', sprite: '🎖️', effect: { gloirePct: 20 } },
          { name: 'Gloire III', desc: '+25\u202f% de Gloire gagnée', sprite: '🦅', effect: { gloirePct: 25 } },
          { name: 'Gloire IV', desc: '+30\u202f% de Gloire gagnée', sprite: '🦁', effect: { gloirePct: 30 } },
          { name: 'Gloire V', desc: '+40\u202f% de Gloire gagnée', sprite: '👑', effect: { gloirePct: 40 } },
        ],
      },
      {
        id: 'heritage', name: "Voie de l'Héritage",
        nodes: [
          { name: 'Départ Armé', desc: '10 paysans au départ de chaque Croisade', sprite: '🥾', effect: { startTroops: 10 } },
          { name: 'Garnison', desc: `${RALLIES} soldats rejoignent ton armée à l'ouverture de la zone ${TROOPS.soldat.unlockZone}`, sprite: '⛺', effect: { rallySoldat: RALLIES } },
          { name: 'Chevaliers Vassaux', desc: `${RALLIES} chevaliers rejoignent ton armée à l'ouverture de la zone ${TROOPS.chevalier.unlockZone}`, sprite: '🏰', effect: { rallyChevalier: RALLIES } },
        ],
      },
    ],
    wonders: [
      { name: 'Porte-bannière', desc: `${ELANS.marche.nom} (or ×${ELANS.marche.goldMult}) et ${ELANS.ban.nom} (armée ×${ELANS.ban.dmgMult}) durent ${pct(SURGE_PCT)} plus longtemps`, sprite: '🚩', effect: { surgePct: SURGE_PCT } },
      { name: 'Étendards plantés', desc: 'Chaque zone vaincue dans la Croisade : +0,5\u202f% dégâts', sprite: '🎌', effect: { bannerPct: 0.5 } },
      { name: 'Fanfare', desc: `Un boss vaincu après ${seconds(FANFARE_FIGHT_MS)} de combat lance un ${ELANS.ban.nom} : armée ×${ELANS.ban.dmgMult} pendant ${seconds(FANFARE_TICKS * TICK_MS)}`, sprite: '🎺', effect: { fanfareTicks: FANFARE_TICKS } },
    ],
    caps: {
      gloire: { name: 'Apothéose', desc: 'Gloire ×2', sprite: '☀️', effect: { gloireMult: 2 } },
      heritage: { name: 'Armée de Légende', desc: `Chaque boss vaincu libère ${LIBERES} paysans, qui rejoignent ton armée`, sprite: '🐉', effect: { freedPeasants: LIBERES } },
    },
  },
}

function buildTree() {
  const nodes = [{ ...ROOT, branch: null, depth: 0, x: 0, y: 0, requires: [], cost: TIER_COSTS[0] }]
  // Nœud commun : accessible depuis la racine, hors de toute spécialisation.
  nodes.push({ ...CHAMPION, branch: null, depth: 3, x: 0, y: 3, requires: [ROOT.id], cost: TIER_COSTS[3], keystone: true })
  COMMON_NODES.forEach(n => nodes.push({ ...n, branch: null, cost: TIER_COSTS[n.depth], keystone: true }))

  BRANCHES.forEach((branch, i) => {
    const spec = BRANCH_SPECS[branch.id]
    const axis = BRANCH_X[i]

    const trunkIds = []
    spec.trunk.forEach((node, t) => {
      const id = `${branch.id}-tronc${t + 1}`
      nodes.push({
        ...node,
        id,
        branch: branch.id,
        depth: t + 1,
        x: axis * (t === 0 ? 0.6 : 1),
        y: t + 1,
        requires: t === 0 ? [ROOT.id] : [trunkIds[t - 1]],
        cost: TIER_COSTS[t + 1],
      })
      trunkIds.push(id)
    })

    // Fourche : deux voies parallèles qui ne se rejoignent PLUS. Chacune finit
    // sur sa propre clé de voûte — on part du centre et on s'enfonce, sans col
    // commun qui annulerait la spécialisation au dernier palier.
    spec.limbs.forEach((limb, l) => {
      const side = l === 0 ? -1 : 1
      let previous = trunkIds[trunkIds.length - 1]
      limb.nodes.forEach((node, k) => {
        const id = `${branch.id}-${limb.id}${k + 1}`
        nodes.push({
          ...node,
          id,
          branch: branch.id,
          limb: limb.id,
          limbName: limb.name,
          depth: 3 + k,
          x: axis + side * LIMB_SPREAD,
          y: 3 + k,
          requires: [previous],
          cost: TIER_COSTS[3 + k],
        })
        previous = id
      })
      const capId = `${branch.id}-${limb.id}-apex`
      nodes.push({
        ...spec.caps[limb.id],
        id: capId,
        branch: branch.id,
        limb: limb.id,
        limbName: limb.name,
        depth: 7,
        x: axis + side * LIMB_SPREAD,
        y: 7,
        requires: [previous],
        keystone: true,
        cost: TIER_COSTS[7],
      })
    })

    spec.wonders.forEach((node, k) => nodes.push({
      ...node,
      id: `${branch.id}-merveille${k + 1}`,
      branch: branch.id,
      limb: 'merveille',
      limbName: WONDER_NAME,
      depth: 3 + k,
      x: axis,
      y: 3 + k,
      requires: [k === 0 ? trunkIds[trunkIds.length - 1] : `${branch.id}-merveille${k}`],
      cost: WONDER_COSTS[k],
    }))
  })

  return nodes
}

export const TREE = buildTree()

const byNodeId = TREE.reduce((acc, n) => ({ ...acc, [n.id]: n }), {})

export const ROOT_ID = ROOT.id
export const CHAMPION_ID = CHAMPION.id

export function nodeById(id) {
  return byNodeId[id] ?? null
}

export function branchNodes(branchId) {
  return TREE.filter(n => n.branch === branchId).sort((a, b) => a.depth - b.depth)
}

// Les arêtes du graphe, pour le rendu : une par couple (parent → enfant).
export const EDGES = TREE.flatMap(n => n.requires.map(from => ({ from, to: n.id })))

export function requirementsOf(id) {
  return byNodeId[id]?.requires ?? []
}

// Déblocable = TOUS les parents acquis.
export function isUnlockable(id, owned) {
  const node = byNodeId[id]
  if (!node || owned.includes(id)) return false
  return node.requires.every(req => owned.includes(req))
}

// Achat pur : renvoie { gloire, owned } ou null si impossible.
export function buyNode(id, owned, gloire) {
  if (!isUnlockable(id, owned)) return null
  const node = byNodeId[id]
  if (gloire < node.cost) return null
  return { gloire: gloire - node.cost, owned: [...owned, id] }
}

export function buyAllAffordable(owned, gloire) {
  let state = { gloire, owned }
  const bought = []
  for (;;) {
    const next = TREE
      .filter(n => isUnlockable(n.id, state.owned) && n.cost <= state.gloire)
      .sort((a, b) => a.cost - b.cost)[0]
    if (!next) break
    state = buyNode(next.id, state.owned, state.gloire)
    bought.push(next.id)
  }
  return { ...state, bought }
}

export function totalSpent(owned) {
  return owned.reduce((sum, id) => sum + (byNodeId[id]?.cost ?? 0), 0)
}

export function treeTotalCost() {
  return TREE.reduce((sum, n) => sum + n.cost, 0)
}

// Coût pour atteindre un nœud, prérequis compris et déjà-acquis déduits. Sert à
// l'affichage (« encore 245 Gloire pour cet apex ») et à l'équilibrage.
export function costToReach(id, owned = []) {
  const visited = new Set(owned)
  let total = 0
  const walk = (nodeId) => {
    if (visited.has(nodeId)) return
    visited.add(nodeId)
    const node = byNodeId[nodeId]
    if (!node) return
    node.requires.forEach(walk)
    total += node.cost
  }
  walk(id)
  return total
}

// ---------- ÉCHOS : le puits de Gloire sans fin ----------
//
// Une branche entièrement acquise ouvre son « Écho », achetable INDÉFINIMENT.
// Sans lui, l'Arbre est un puits fini : avec les zones sans fin, un joueur
// profond gagne davantage que l'Arbre entier en un run et n'aurait plus rien à
// acheter — le plateau qu'on venait de supprimer reviendrait.
export const ECHO_BASE_COST = 1000
export const ECHO_COST_GROWTH = 1.5
export const ECHO_PCT = 25

const ECHO_EFFECT = { guerre: 'dmgPct', fortune: 'goldPct', reliques: 'relicPct', croisade: 'gloirePct' }

export function isBranchComplete(branchId, owned) {
  return branchNodes(branchId).every(n => owned.includes(n.id))
}

export function echoCost(level) {
  return Math.floor(ECHO_BASE_COST * Math.pow(ECHO_COST_GROWTH, level))
}

export function buyEcho(branchId, owned, echoes, gloire) {
  if (!ECHO_EFFECT[branchId] || !isBranchComplete(branchId, owned)) return null
  const level = echoes[branchId] ?? 0
  const cost = echoCost(level)
  if (!(gloire >= cost && cost <= Number.MAX_VALUE)) return null
  return { gloire: gloire - cost, echoes: { ...echoes, [branchId]: level + 1 } }
}

export function buyEchoMax(branchId, owned, echoes, gloire) {
  let step = buyEcho(branchId, owned, echoes, gloire)
  if (!step) return null
  let last
  let levels = 0
  while (step) {
    last = step
    levels += 1
    step = buyEcho(branchId, owned, last.echoes, last.gloire)
  }
  return { ...last, levels, cost: gloire - last.gloire }
}

export function sanitizeEchoes(raw) {
  const out = {}
  for (const branchId of Object.keys(ECHO_EFFECT)) {
    const lvl = raw?.[branchId]
    if (Number.isFinite(lvl) && lvl > 0) out[branchId] = Math.floor(lvl)
  }
  return out
}

// Agrégation. Les `*Pct` s'additionnent (paliers d'une même idée), les `*Mult`
// se multiplient (apex), et les deux se composent.
export function treeEffects(owned = [], echoes = {}) {
  const echoPct = (key) => Object.entries(echoes).reduce(
    (s, [branchId, lvl]) => s + (ECHO_EFFECT[branchId] === key ? ECHO_PCT * (lvl ?? 0) : 0),
    0,
  )
  const sum = (key) => owned.reduce((s, id) => s + (byNodeId[id]?.effect[key] ?? 0), 0) + echoPct(key)
  const mult = (key) => owned.reduce((m, id) => m * (byNodeId[id]?.effect[key] ?? 1), 1)
  const has = (key) => owned.some(id => byNodeId[id]?.effect[key] === true)

  return {
    dmgMult: (1 + sum('dmgPct') / 100) * mult('dmgMult'),
    goldMult: (1 + sum('goldPct') / 100) * mult('goldMult'),
    // Plancher à 25% du prix : arbre complet, recruter doit coûter quelque chose.
    costMult: Math.max(0.25, 1 - sum('costPct') / 100),
    cooldownMult: Math.max(0.25, 1 - sum('cooldownPct') / 100),
    // Critiques : l'Arbre pilote désormais la fréquence (points) ET la puissance.
    critChanceBonus: sum('critChancePts'),
    critMultBonus: sum('critMultBonus'),
    qualityLevel: sum('qualityLevel'),
    relicEffectMult: (1 + sum('relicPct') / 100) * mult('relicMult'),
    meltMult: 1 + sum('meltPct') / 100,
    gloireMult: (1 + sum('gloirePct') / 100) * mult('gloireMult'),
    invCapBonus: Math.max(sum('invCap'), sum('invTient') - BASE_INVENTORY_CAP),
    relicDrops: sum('relicDrops'),
    startTroops: sum('startTroops'),
    rallySoldat: sum('rallySoldat'),
    rallyChevalier: sum('rallyChevalier'),
    freedPeasants: sum('freedPeasants'),
    startGold: sum('startGold'),
    championUnlocked: has('unlockChampion'),
    troopsUnlocked: [
      ...(has('unlockChampion') ? ['champion'] : []),
      ...owned.map(id => byNodeId[id]?.effect.unlockTroop).filter(Boolean),
    ],
    activesUnlocked: owned.map(id => byNodeId[id]?.effect.unlockActive).filter(Boolean),
    autoRecruit: has('autoRecruit'),
    reapPct: sum('reapPct'),
    ragePct: sum('ragePct'),
    breachTicks: sum('breachTicks'),
    blazePct: sum('blazePct'),
    chargeBonus: sum('chargeBonus'),
    goldenMult: mult('goldenMult'),
    goldenVein: sum('goldenVein'),
    lurePct: sum('lurePct'),
    bossGoldMult: mult('bossGoldMult'),
    haloPct: sum('haloPct'),
    refreshActives: has('refreshActives'),
    awakenPct: sum('awakenPct'),
    featPct: sum('featPct'),
    surgePct: sum('surgePct'),
    bannerPct: sum('bannerPct'),
    fanfareTicks: sum('fanfareTicks'),
  }
}

// --- Migrations --------------------------------------------------------------

// Le chemin minimal jusqu'au Serment du Champion, prérequis compris. Les deux
// migrations s'en servent pour ne jamais retirer un tier de troupe déjà acquis.
// Chemin minimal jusqu'au Champion. Depuis l'US 28 il pend directement à la
// racine : accorder le tier ne force plus à offrir toute une branche Guerre.
function championPath() {
  const path = []
  const walk = (id) => {
    if (path.includes(id)) return
    byNodeId[id].requires.forEach(walk)
    path.push(id)
  }
  walk(CHAMPION.id)
  return path
}

// Save v1 : l'ancienne Forge (6 upgrades à niveaux). On rembourse la Gloire
// dépensée plutôt que d'inventer une équivalence nœud par nœud.
const LEGACY_COSTS = { fureur: 5, butin: 5, intendance: 8, discipline: 12, fortune: 15, champion: 50 }

export function migrateFromMetaLevels(metaLevels = {}, gloire = 0) {
  let refund = 0
  for (const [id, base] of Object.entries(LEGACY_COSTS)) {
    const level = metaLevels[id] ?? 0
    for (let l = 0; l < level; l++) refund += base * Math.pow(l + 1, 2)
  }
  const owned = (metaLevels.champion ?? 0) > 0 ? championPath() : []
  if (owned.length) refund = Math.max(0, refund - LEGACY_COSTS.champion)
  return { owned, gloire: gloire + refund }
}

// Save v2 : l'arbre en quatre colonnes (`guerre-1` … `croisade-10`). La topologie
// change, donc les ids ne correspondent plus. Même politique : on rembourse ce
// qui avait été dépensé et le joueur replace où il veut. Un Champion acquis le
// reste (l'ancien `guerre-6` était le Serment).
export function migrateFromLinearTree(oldNodeIds = [], gloire = 0) {
  let refund = 0
  for (const id of oldNodeIds) {
    const tier = Number(String(id).split('-')[1])
    if (Number.isFinite(tier) && tier >= 1 && tier <= TIER_COSTS.length) refund += TIER_COSTS[tier - 1]
  }
  const owned = oldNodeIds.includes('guerre-6') ? championPath() : []
  if (owned.length) refund = Math.max(0, refund - totalSpent(owned))
  return { owned, gloire: gloire + refund }
}

// v3 → v4 : l'Arbre reconvergeait vers une couronne unique, ce qui annulait au
// dernier palier la spécialisation qu'il venait d'offrir. Les clés de voûte de
// branche (`<branche>-cle`), les apex de branche (`<branche>-apex`) et la
// couronne ont disparu au profit d'une clé PAR VOIE.
//
// Même politique que les migrations précédentes : on rembourse ce qui a été
// dépensé et le joueur replace où il veut, plutôt que d'inventer une
// équivalence nœud à nœud qui mentirait sur son intention.
const CONVERGENT_COSTS = {
  couronne: TIER_COSTS[9],
  ...Object.fromEntries(BRANCHES.flatMap(({ id }) => [[`${id}-cle`, TIER_COSTS[7]], [`${id}-apex`, TIER_COSTS[8]]])),
  ...Object.fromEntries([1, 2, 3, 4].map(n => [`guerre-cor${n}`, TIER_COSTS[n + 2]])),
}

function keepReachable(oldNodeIds, gloire, costOf) {
  const owned = oldNodeIds.filter(id => byNodeId[id])
  const reachable = []
  for (let next; (next = owned.find(id => isUnlockable(id, reachable)));) reachable.push(next)
  const lost = [...new Set(oldNodeIds)].filter(id => !reachable.includes(id))
  return { owned: reachable, gloire: gloire + lost.reduce((s, id) => s + (byNodeId[id]?.cost ?? costOf[id] ?? 0), 0) }
}

const RETIRED_COSTS = Object.fromEntries(
  ['guerre-lame4', 'fortune-pillage4', 'reliques-reliquaire4', 'croisade-heritage4'].map(id => [id, 190]),
)

export function migrateFromConvergentTree(oldNodeIds = [], gloire = 0) {
  return keepReachable(oldNodeIds, gloire, { ...CONVERGENT_COSTS, ...RETIRED_COSTS })
}

export function migrateFromTwoLimbTree(oldNodeIds = [], gloire = 0) {
  return keepReachable(oldNodeIds, gloire, RETIRED_COSTS)
}
