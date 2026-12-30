// Catalogue de reliques + tirage pondéré. Logique pure (rng injectable) pour
// rester testable. Une relique en jeu est une instance { uid, defId, rarity } ;
// sa magnitude d'effet est dérivée du catalogue au runtime (pas snapshotée),
// ce qui garde la save mince et migrable.

// Raretés : poids de tirage, couleur d'affichage, multiplicateur d'effet.
export const RARITIES = {
  commun:     { label: 'Commun',     weight: 70, color: '#9aa0a6', mult: 1 },
  rare:       { label: 'Rare',       weight: 25, color: '#4ea1ff', mult: 2.5 },
  legendaire: { label: 'Légendaire', weight: 5,  color: '#d4af37', mult: 6 },
  mythique:   { label: 'Mythique',   weight: 0,  color: '#b14cff', mult: 6 },
}

// Définitions. effect.type ∈ { 'dmg', 'gold', 'crit', 'warcry' }.
// 'crit' ajoute des POINTS de chance de critique (pas un pourcentage relatif) :
// +6 sur une base de 8 fait passer à 14% de chance, ce qui est lisible.
// base = effet en % à la rareté commune ; magnitude = base * RARITIES[rarity].mult.
export const RELIQUES = {
  lame_rouillee:  { name: 'Lame Rouillée',     slot: 'arme',     sprite: '🗡️', effect: { type: 'dmg',  base: 5 } },
  hache_brisee:   { name: 'Hache Brisée',      slot: 'arme',     sprite: '🪓', effect: { type: 'dmg',  base: 6 } },
  cotte_maille:   { name: 'Cotte de Mailles',  slot: 'armure',   sprite: '🛡️', effect: { type: 'dmg',  base: 4 } },
  heaume_terni:   { name: 'Heaume Terni',      slot: 'armure',   sprite: '⛑️', effect: { type: 'dmg',  base: 4 } },
  banniere_loup:  { name: 'Bannière du Loup',  slot: 'banniere', sprite: '🚩', effect: { type: 'gold', base: 8 } },
  oriflamme:      { name: 'Oriflamme',         slot: 'banniere', sprite: '🏴', effect: { type: 'gold', base: 10 } },
  amulette_os:    { name: "Amulette d'Os",     slot: 'amulette', sprite: '📿', effect: { type: 'gold', base: 7 } },
  anneau_corbeau: { name: 'Anneau du Corbeau', slot: 'amulette', sprite: '💍', effect: { type: 'gold', base: 9 } },
  dague_traitre:  { name: 'Dague du Traître',  slot: 'arme',     sprite: '🔪', effect: { type: 'crit', base: 3 } },
  oeil_faucon:    { name: 'Œil du Faucon',     slot: 'amulette', sprite: '🦅', effect: { type: 'crit', base: 2 } },
  gantelet_brise: { name: 'Gantelet Brisé',    slot: 'armure',   sprite: '🥊', effect: { type: 'crit', base: 2 } },
  epee_pourfendeuse: { name: 'Épée Pourfendeuse',    slot: 'arme',     sprite: '⚔️', effect: { type: 'dmg',    base: 15, contre: 'demon' } },
  masse_briseur:     { name: 'Masse du Briseur',     slot: 'arme',     sprite: '🔨', effect: { type: 'dmg',    base: 15, contre: 'construct' } },
  heaume_tueur_rois: { name: 'Heaume du Tueur de Rois', slot: 'armure', sprite: '👑', effect: { type: 'dmg',   base: 10, contre: 'boss' } },
  lanterne_veilleur: { name: 'Lanterne du Veilleur', slot: 'amulette', sprite: '🏮', effect: { type: 'dmg',    base: 12, contre: 'ombre' } },
  cor_heraut:        { name: 'Cor du Héraut',        slot: 'banniere', sprite: '📯', effect: { type: 'warcry', base: 14 } },
  arc_lunaire:       { name: 'Arc Lunaire',           slot: 'arme',     sprite: '🏹', effect: { type: 'dmg',    base: 5 } },
  cape_plumes:       { name: 'Cape de Plumes',        slot: 'armure',   sprite: '🧥', effect: { type: 'crit',   base: 2 } },
  peau_loup:         { name: 'Peau de Loup',          slot: 'armure',   sprite: '🐺', effect: { type: 'dmg',    base: 4 } },
  etendard_aile:     { name: 'Étendard Ailé',         slot: 'banniere', sprite: '🪽', effect: { type: 'gold',   base: 9 } },
  timbales_guerre:   { name: 'Timbales de Guerre',    slot: 'banniere', sprite: '🥁', effect: { type: 'warcry', base: 14 } },
  etendard_foudre:   { name: 'Étendard de la Foudre', slot: 'banniere', sprite: '🏳️', effect: { type: 'gold',   base: 8 } },
  grelots_fou:       { name: 'Grelots du Fou',        slot: 'amulette', sprite: '🛎️', effect: { type: 'gold',   base: 8 } },
  pierre_foudre:     { name: 'Pierre de Foudre',      slot: 'amulette', sprite: '🪁', effect: { type: 'crit',   base: 2 } },
}

export const RELIQUE_SLOTS = ['arme', 'armure', 'banniere', 'amulette']
export const EFFECT_LABELS = { dmg: '\u202f% dégâts', gold: '\u202f% or', crit: ' pts de critique', warcry: '\u202f% durée du Cri de Guerre' }
export const NICHE_LABELS = { demon: 'les démons', construct: 'les automates', ombre: 'les ombres', boss: 'les boss' }
export const WARCRY_DURATION_MAX = 2
export const SLOT_LABELS = { arme: 'Arme', armure: 'Armure', banniere: 'Bannière', amulette: 'Amulette' }
export const SLOT_ICONS = { arme: '⚔️', armure: '🛡️', banniere: '🚩', amulette: '📿' }

const DEF_IDS = Object.keys(RELIQUES)

export const WORN_DROP_SHARE = 0.025

function drawDefId(roll, portees, share) {
  const kinds = portees.filter(r => RELIQUES[r.defId])
  const own = kinds.length * share
  if (roll < own) return kinds[Math.floor(roll / own * kinds.length)].defId
  return DEF_IDS[Math.min(DEF_IDS.length - 1, Math.floor((roll - own) / (1 - own) * DEF_IDS.length))]
}

export function reliquesWithSprites(spriteUrls) {
  return Object.fromEntries(DEF_IDS.map(id => [id, { ...RELIQUES[id], spriteUrl: spriteUrls[`relique_${id}`] ?? null }]))
}

// Tirage pur. rng injecté pour testabilité. Renvoie { defId, rarity }.
// weights : override des poids de rareté (upgrade Fortune de la Forge) ; les
// poids par défaut du catalogue s'appliquent si absent. On itère sur les clés de
// RARITIES et non sur celles de `weights` pour que l'ordre commun → rare →
// légendaire reste garanti quelle que soit la forme de l'override.
export function rollRelique(rng = Math.random, weights = null, portees = [], share = WORN_DROP_SHARE) {
  const defId = drawDefId(rng(), portees, share)
  const keys = Object.keys(RARITIES)
  const weightOf = (key) => weights ? (weights[key] ?? 0) : RARITIES[key].weight
  const total = keys.reduce((s, key) => s + weightOf(key), 0)
  let roll = rng() * total
  let rarity = 'commun'
  for (const key of keys) {
    roll -= weightOf(key)
    if (roll < 0) { rarity = key; break }
  }
  return { defId, rarity }
}

export const RELIC_TIER_LEVELS = 5
export const RELIC_LEVEL_LIMIT = 500
export const RELIC_LEVEL_PCT = 15
const RELIC_TIER_MULT = 1.75
const FORGE_LEVEL_COST = 3
const FORGE_TIER_COST = 3125

export function maxForgeLevel(deepestZone = 0) {
  const zone = Math.max(1, Math.floor(Number(deepestZone) || 0))
  return RELIC_TIER_LEVELS * (1 + Math.floor((zone - 1) / 5))
}

export function forgeProgress(level = 0, cap = RELIC_TIER_LEVELS) {
  const maxed = level >= cap
  const done = Math.floor(level / RELIC_TIER_LEVELS)
  const full = maxed && level > 0 && level % RELIC_TIER_LEVELS === 0
  return { maxed, tier: full ? done : done + 1, pips: full ? RELIC_TIER_LEVELS : level % RELIC_TIER_LEVELS }
}

export function nextForgeCap(deepestZone = 0) {
  const level = maxForgeLevel(deepestZone) + RELIC_TIER_LEVELS
  return { level, zone: level - RELIC_TIER_LEVELS + 1 }
}

function forgedLevel(level) {
  return Math.min(Math.max(Math.floor(Number(level) || 0), 0), RELIC_LEVEL_LIMIT)
}

// Multiplicateur d'effet dû aux niveaux forgés.
export function levelMult(level = 0) {
  const lvl = forgedLevel(level)
  const tier = Math.floor(lvl / RELIC_TIER_LEVELS)
  const step = lvl % RELIC_TIER_LEVELS
  return Math.pow(RELIC_TIER_MULT, tier) * (1 + step * RELIC_LEVEL_PCT / 100)
}

// Prix du prochain niveau. null = déjà au plafond du moment. Le coût suit la rareté : une
// légendaire est plus chère à forger, ce qui évite de tout investir sur un commun.
const FORGE_BASE_COST = { commun: 2000, rare: 12000, legendaire: 80000, mythique: 80000 }

export function forgeCost(rarity, level = 0, maxLevel = RELIC_TIER_LEVELS) {
  const lvl = forgedLevel(level)
  if (lvl >= maxLevel) return null
  const base = FORGE_BASE_COST[rarity]
  if (!base) return null
  return Math.floor(base * Math.pow(FORGE_LEVEL_COST, lvl % RELIC_TIER_LEVELS)
                    * Math.pow(FORGE_TIER_COST, Math.floor(lvl / RELIC_TIER_LEVELS)))
}

// Forge pure : renvoie { gold, relic } ou null si impossible.
export function forgeRelique(relic, gold, maxLevel = RELIC_TIER_LEVELS) {
  if (!relic || !RELIQUES[relic.defId]) return null
  const level = forgedLevel(relic.level)
  const cost = forgeCost(relic.rarity, level, maxLevel)
  if (!Number.isFinite(cost) || !(gold >= cost)) return null
  return { gold: gold - cost, relic: { ...relic, level: level + 1 } }
}

export function forgeReliqueMax(relic, gold, maxLevel = RELIC_TIER_LEVELS, mult = 1) {
  const pct = ({ defId, rarity, level }) => applyRelicMult(reliqueEffect(defId, rarity, level), mult).pct
  let etat = { gold, relic }
  let levels = 0
  while (true) {
    const suite = forgeRelique(etat.relic, etat.gold, maxLevel)
    if (!suite || pct(suite.relic) <= pct(etat.relic)) break
    etat = suite
    levels += 1
  }
  return levels ? { ...etat, levels, cost: gold - etat.gold } : null
}

export const SACRIFICE_COUNT = 2

const SACRIFICE_TARGETS = ['legendaire', 'mythique']

export function sacrificeCandidates(relic, inventory = []) {
  if (!relic || !RELIQUES[relic.defId] || !SACRIFICE_TARGETS.includes(relic.rarity)) return []
  const level = relic.level ?? 0
  return inventory
    .filter(r => r.uid !== relic.uid && r.defId === relic.defId && r.rarity === 'legendaire' && (r.level ?? 0) <= level)
    .sort((a, b) => (a.level ?? 0) - (b.level ?? 0))
}

export function sacrificeRelique(relic, inventory, maxLevel = RELIC_TIER_LEVELS) {
  const victims = sacrificeCandidates(relic, inventory).slice(0, SACRIFICE_COUNT)
  const level = forgedLevel(relic?.level)
  if (victims.length < SACRIFICE_COUNT || !Number.isFinite(forgeCost(relic.rarity, level, maxLevel))) return null
  const gone = new Set(victims.map(r => r.uid))
  return {
    inventory: inventory.filter(r => !gone.has(r.uid)),
    relic: { ...relic, level: level + 1 },
  }
}

export const FUSE_COUNT = 3
const RARITY_LADDER = ['commun', 'rare', 'legendaire']

export function nextRarity(rarity) {
  const i = RARITY_LADDER.indexOf(rarity)
  return i >= 0 && i < RARITY_LADDER.length - 1 ? RARITY_LADDER[i + 1] : null
}

const isUnforged = r => !(r.level > 0)

export function fusableGroups(inventory = []) {
  const groups = new Map()
  for (const r of inventory) {
    if (!RELIQUES[r.defId] || !nextRarity(r.rarity) || !isUnforged(r)) continue
    const key = `${r.defId}:${r.rarity}`
    groups.set(key, [...(groups.get(key) ?? []), r])
  }
  return [...groups.entries()]
    .filter(([, list]) => list.length >= FUSE_COUNT)
    .map(([key]) => {
      const [defId, rarity] = key.split(':')
      return { defId, rarity }
    })
}

export function fuseRelique(inventory, defId, rarity, nextUid) {
  const target = nextRarity(rarity)
  if (!target || !RELIQUES[defId]) return null
  const consumed = inventory.filter(r => r.defId === defId && r.rarity === rarity && isUnforged(r)).slice(0, FUSE_COUNT)
  if (consumed.length < FUSE_COUNT) return null
  const consumedUids = new Set(consumed.map(r => r.uid))
  return {
    inventory: inventory.filter(r => !consumedUids.has(r.uid)),
    relic: { uid: nextUid, defId, rarity: target, level: 0 },
  }
}

export function fusionsMythiques(inventory = [], equipped = {}) {
  const legendaires = new Map()
  for (const r of inventory) {
    if (!RELIQUES[r.defId] || r.rarity !== 'legendaire') continue
    legendaires.set(r.defId, [...(legendaires.get(r.defId) ?? []), r])
  }
  const possedees = new Set([...inventory, ...Object.values(equipped)].filter(r => r?.rarity === 'mythique').map(r => r.defId))
  return [...legendaires]
    .filter(([defId, list]) => list.length >= FUSE_COUNT && !possedees.has(defId))
    .map(([defId, list]) => {
      const slot = RELIQUES[defId].slot
      const pris = [...list].sort((a, b) => (a.level ?? 0) - (b.level ?? 0)).slice(0, FUSE_COUNT)
      const portee = equipped[slot]?.defId === defId && equipped[slot].rarity === 'legendaire' ? equipped[slot] : null
      const level = Math.max(portee?.level ?? 0, ...pris.map(r => r.level ?? 0))
      return { defId, slot, pris, portee, level }
    })
    .sort((a, b) =>
      reliqueEffect(b.defId, 'mythique', b.level).pct - reliqueEffect(a.defId, 'mythique', a.level).pct ||
      RELIQUE_SLOTS.indexOf(a.slot) - RELIQUE_SLOTS.indexOf(b.slot) ||
      a.defId.localeCompare(b.defId))
}

export function forgerMythique(inventory, equipped, defId, nextUid) {
  const fusion = fusionsMythiques(inventory, equipped).find(f => f.defId === defId)
  if (!fusion) return null
  const { slot, pris, portee, level } = fusion
  const gone = new Set(pris.map(r => r.uid))
  const reste = inventory.filter(r => !gone.has(r.uid))
  const relic = { ...portee, uid: nextUid, defId, rarity: 'mythique', level }
  if (!portee) return { inventory: [...reste, relic], equipped, relic, portee: false }
  return { inventory: [...reste, portee], equipped: { ...equipped, [slot]: relic }, relic, portee: true }
}

// Effet (%) d'une instance, dérivé du catalogue et de ses niveaux forgés. null si
// defId inconnu (relique fantôme d'une save plus ancienne) — l'appelant filtre.
export function reliqueEffect(defId, rarity, level = 0) {
  const def = RELIQUES[defId]
  if (!def) return null
  const pct = def.effect.base * (RARITIES[rarity]?.mult ?? 1) * levelMult(level)
  // Arrondi à une décimale : 6 × 2,5 × 1,45 donnerait 21,749999999999996.
  const effect = { type: def.effect.type, pct: Math.round(pct * 10) / 10 }
  return def.effect.contre ? { ...effect, contre: def.effect.contre } : effect
}

export function applyRelicMult(effect, mult = 1) {
  const pct = effect.pct * mult
  return { ...effect, pct: effect.type === 'warcry' ? Math.min(pct, (WARCRY_DURATION_MAX - 1) * 100) : pct }
}

export function effectLabel(effect) {
  const label = EFFECT_LABELS[effect.type]
  return effect.contre ? `${label} contre ${NICHE_LABELS[effect.contre]}` : label
}

export function relicDamageMult(effects, enemyType = null, isBoss = false) {
  return 1 + effects
    .filter(e => e.type === 'dmg' && (!e.contre || e.contre === enemyType || (e.contre === 'boss' && isBoss)))
    .reduce((s, e) => s + e.pct / 100, 0)
}

export function warCryDurationMult(effects) {
  const pct = effects.filter(e => e.type === 'warcry').reduce((s, e) => s + e.pct, 0)
  return Math.min(WARCRY_DURATION_MAX, 1 + pct / 100)
}

export function sumEffects(effects) {
  const totals = new Map()
  for (const e of effects) {
    const label = effectLabel(e)
    totals.set(label, { ...e, label, pct: (totals.get(label)?.pct ?? 0) + e.pct })
  }
  const order = Object.keys(EFFECT_LABELS)
  return [...totals.values()].sort((a, b) =>
    order.indexOf(a.type) - order.indexOf(b.type) || (a.contre ? 1 : 0) - (b.contre ? 1 : 0))
}

// Or rendu par la fonte (auto-recyclage) d'une relique, par rareté.
export const MELT_GOLD = { commun: 15, rare: 50, legendaire: 200, mythique: 800 }

// Une relique forgée rend davantage : l'or investi n'est pas entièrement perdu
// si le cap d'inventaire la sacrifie.
export function meltValue(rarity, level = 0) {
  return Math.floor(Math.round((MELT_GOLD[rarity] ?? 0) * levelMult(level) * 1e6) / 1e6)
}

export const BASE_INVENTORY_CAP = 30

export const sorteKey = r => `${r.defId}:${r.rarity}`

const rank = r => Object.keys(RARITIES).indexOf(r.rarity)

export function stackInventory(inventory = []) {
  const stacks = new Map()
  for (const r of inventory) {
    if (!RELIQUES[r.defId]) continue
    const level = r.level ?? 0
    const key = sorteKey(r)
    const stack = stacks.get(key)
    const count = (stack?.count ?? 0) + 1
    if (stack && level <= stack.level) stack.count = count
    else stacks.set(key, { key, relic: r, level, count, slot: RELIQUES[r.defId].slot, effect: reliqueEffect(r.defId, r.rarity, level) })
  }
  return [...stacks.values()].sort((a, b) =>
    RELIQUE_SLOTS.indexOf(a.slot) - RELIQUE_SLOTS.indexOf(b.slot) ||
    b.effect.pct - a.effect.pct ||
    rank(b.relic) - rank(a.relic) ||
    a.key.localeCompare(b.key))
}

function strength(r) {
  return RELIQUES[r.defId] ? (RARITIES[r.rarity]?.mult ?? 1) * levelMult(r.level) : 0
}

function sortes(inventory) {
  const groups = new Map()
  for (const r of inventory) {
    if (!RELIQUES[r.defId]) continue
    const key = sorteKey(r)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(r)
  }
  return [...groups.values()]
}

export function countSortes(inventory = []) {
  return sortes(inventory).length
}

function weakestSorte(inventory) {
  return sortes(inventory)
    .filter(relics => relics[0].rarity !== 'mythique')
    .map(relics => ({ relics, force: Math.max(...relics.map(strength)), age: Math.min(...relics.map(r => r.uid)) }))
    .sort((a, b) => a.force - b.force || a.relics.length - b.relics.length || a.age - b.age)[0]?.relics
}

export function rangeInventory(inventory, arrivals, cap, nextUid) {
  const room = Math.max(cap, countSortes(inventory))
  let bag = arrivals.length ? [...inventory, ...arrivals] : inventory
  let uid = nextUid
  const fusions = []
  for (let group = fusableGroups(bag)[0]; group; group = fusableGroups(bag)[0]) {
    const res = fuseRelique(bag, group.defId, group.rarity, uid++)
    bag = [...res.inventory, res.relic]
    fusions.push({ defId: group.defId, from: group.rarity, relic: res.relic })
  }
  const melted = []
  for (let relics = weakestSorte(bag); relics && countSortes(bag) > room; relics = weakestSorte(bag)) {
    const gone = new Set(relics)
    bag = bag.filter(r => !gone.has(r))
    melted.push({ defId: relics[0].defId, rarity: relics[0].rarity, relics })
  }
  return { inventory: bag, nextUid: uid, fusions, melted }
}

export function meltGold(melted, mult = 1) {
  const total = melted.flatMap(m => m.relics).reduce((s, r) => s + meltValue(r.rarity, r.level), 0)
  return Math.floor(total * mult)
}

// Équipe une relique (pur, immutable). La retire de l'inventaire, l'installe
// dans son slot ; l'ancienne relique du slot retourne en inventaire.
// Invariant : une instance est soit en inventaire, soit équipée — jamais les deux.
export function equipRelique(inventory, equipped, relic) {
  const slot = RELIQUES[relic.defId].slot
  const current = equipped[slot]
  let nextInventory = inventory.filter(r => r.uid !== relic.uid)
  if (current) nextInventory = [...nextInventory, current]
  return { inventory: nextInventory, equipped: { ...equipped, [slot]: relic } }
}
