// Persistance localStorage versionnée et défensive.
// On ne sérialise que des primitifs durables (jamais les dérivés ni les
// états transients). Le format est pensé extensible : `version` + champs
// additifs lus avec défaut, pour qu'une save plus ancienne ne casse pas.
import { migrateFromMetaLevels, migrateFromLinearTree, migrateFromConvergentTree, migrateFromTwoLimbTree } from './tree.js'
import { doctrinesFromOldLines, migrateTroopUpgrades } from './upgrades.js'
import { clampFinite } from './economy.js'

const SAVE_KEY = 'croisade.save'
const SLOT_KEY = 'croisade.slot'
export const SLOT_COUNT = 3

export function sanitizeSlot(raw) {
  const n = Math.floor(Number(raw))
  return n >= 1 && n <= SLOT_COUNT ? n : 1
}

export function slotKey(slot) {
  const n = sanitizeSlot(slot)
  return n === 1 ? SAVE_KEY : `${SAVE_KEY}.${n}`
}

function readSlot() {
  try {
    return sanitizeSlot(localStorage.getItem(SLOT_KEY))
  } catch (_) {
    return 1
  }
}

const slot = readSlot()

export function activeSlot() {
  return slot
}

export function switchSlot(next) {
  const n = sanitizeSlot(next)
  if (n === slot) return false
  try {
    localStorage.setItem(SLOT_KEY, String(n))
  } catch (_) {
    return false
  }
  return true
}

export function readKey(key) {
  try {
    return localStorage.getItem(key)
  } catch (_) {
    return null
  }
}

export function slotSummaries() {
  return Array.from({ length: SLOT_COUNT }, (_, i) => (
    { slot: i + 1, active: i + 1 === slot, resume: describeSave(parseSave(readKey(slotKey(i + 1)))) }
  ))
}

export function summaryText(resume) {
  if (!resume) return 'Nouvelle partie'
  return `Zone ${resume.zone} · ${resume.croisades} Croisade${resume.croisades > 1 ? 's' : ''} · ${resume.succes} succès`
}

let sealed = false

export function eraseSlot(target) {
  const n = sanitizeSlot(target)
  try {
    localStorage.removeItem(slotKey(n))
  } catch (_) {
    return false
  }
  if (n === slot) sealed = true
  return true
}

const SOUND_KEY = 'croisade.son'

export function deviceSound(device, current, others = []) {
  const source = device ?? current
    ?? [...others].sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0))[0]
  return { soundOn: source?.soundOn !== false, volume: source?.volume ?? 0.5 }
}

export function saveSound({ soundOn, volume }) {
  try {
    localStorage.setItem(SOUND_KEY, JSON.stringify({ soundOn, volume }))
  } catch (_) {
    return false
  }
  return true
}

export function loadSound() {
  const device = parseObject(readKey(SOUND_KEY))
  if (device) return deviceSound(device)
  const saves = Array.from({ length: SLOT_COUNT }, (_, i) => parseObject(readKey(slotKey(i + 1))))
  const sound = deviceSound(null, saves[slot - 1], saves.filter(Boolean))
  saveSound(sound)
  return sound
}

function parseObject(raw) {
  try {
    const data = JSON.parse(raw)
    return typeof data === 'object' ? data : null
  } catch (_) {
    return null
  }
}
export const SAVE_VERSION = 6

const emptyEquipped = () => ({ arme: null, armure: null, banniere: null, amulette: null })

// Construit le payload durable depuis l'état courant. Les `?? ` rendent la
// sérialisation tolérante aux champs pas encore introduits (reliques en CP2).
export function serialize(state) {
  return {
    version: SAVE_VERSION,
    gold: state.gold ?? 0,
    counts: state.counts ?? {},
    currentZone: state.currentZone ?? 1,
    wave: state.wave ?? 1,
    mobIdx: state.mobIdx ?? 0,
    horde: state.horde ?? null,
    enemyName: state.enemyName ?? null,
    enemyHp: state.enemyHp ?? null,
    bossFired: state.bossFired ?? null,
    bossMissed: state.bossMissed ?? null,
    bossPending: state.bossPending ?? null,
    bossTicksLeft: state.bossTicksLeft ?? 0,
    bossCrushed: state.bossCrushed ?? false,
    bossJudged: state.bossJudged ?? false,
    golden: state.golden ?? false,
    vein: state.vein ?? 0,
    cooldowns: state.cooldowns ?? {},
    zonesUnlocked: state.zonesUnlocked ?? 1,
    inventory: state.inventory ?? [],
    equipped: state.equipped ?? emptyEquipped(),
    nextReliqueUid: state.nextReliqueUid ?? 0,
    // Prestige (CP2). zonesCleared compte les boss de zone battus dans le run
    // courant : zonesUnlocked ne peut pas servir, il plafonne à la dernière zone.
    zonesCleared: state.zonesCleared ?? 0,
    wavesCleared: state.wavesCleared ?? 0,
    runDepart: state.runDepart ?? 1,
    gloire: state.gloire ?? 0,
    treeNodes: state.treeNodes ?? [],
    echoes: state.echoes ?? {},
    biome: state.biome ?? 'croisade',
    // Pierre de Vœu en cours (US 34). null = aucune.
    voeu: state.voeu ?? null,
    serment: state.serment ?? null,
    sceaux: state.sceaux ?? {},
    // Voie empruntée pour la zone courante (US 41).
    voie: state.voie ?? 'directe',
    zonesBattues: state.zonesBattues ?? 0,
    zonesForcees: state.zonesForcees ?? 0,
    deepestEver: state.deepestEver ?? 0,
    troopUpgrades: state.troopUpgrades ?? {},
    oldDoctrines: state.oldDoctrines ?? {},
    compagnonnages: state.compagnonnages ?? [],
    prestigeCount: state.prestigeCount ?? 0,
    // Préférence d'UI, pas de la progression — mais persistée quand même : la
    // redemander à chaque session annulerait le confort qu'elle apporte.
    // Légende (2e prestige, US 28). Champs additifs : une save antérieure
    // les lit à zéro et reste jouable.
    legendePoints: state.legendePoints ?? 0,
    pantheon: state.pantheon ?? {},
    pantheonRespecUsed: state.pantheonRespecUsed ?? false,
    legendeCount: state.legendeCount ?? 0,
    legendeDeepest: state.legendeDeepest ?? 0,
    legendTroops: state.legendTroops ?? [],
    departAchete: state.departAchete ?? false,
    departChoisi: state.departChoisi ?? 1,
    legendBiomes: state.legendBiomes ?? [],
    dragonAchete: state.dragonAchete ?? false,
    dragonNiveau: state.dragonNiveau ?? 0,
    sacre: state.sacre ?? false,
    dragonBoss: state.dragonBoss,
    dragonEcailles: state.dragonEcailles ?? 0,
    dragonCavalier: state.dragonCavalier ?? null,
    // Succès : seuls les ids obtenus et les deux compteurs à vie que les
    // prédicats ne peuvent pas reconstituer depuis l'état courant.
    achievements: state.achievements ?? [],
    bossKills: state.bossKills ?? 0,
    legendaryFound: state.legendaryFound ?? 0,
    wavesTotal: state.wavesTotal ?? 0,
    critCount: state.critCount ?? 0,
    activesCast: state.activesCast ?? 0,
    forgeCount: state.forgeCount ?? 0,
    fuseCount: state.fuseCount ?? 0,
    goldTotal: state.goldTotal ?? 0,
    biomesSeen: state.biomesSeen ?? [],
    neantCrusades: state.neantCrusades ?? 0,
    deepestNoTree: state.deepestNoTree ?? 0,
    exploits: state.exploits ?? [],
    // Horodatage : sans lui on ne peut pas savoir combien de temps le joueur
    // a été absent, et le Conseil du retour n'a rien sur quoi se fonder.
    savedAt: state.savedAt ?? Date.now(),
    // Cartes du Conseil en attente de décision (US 37).
    conseil: state.conseil ?? [],
    // Niveau de la Frappe (US 38) : sans ça, aiguiser ne survivrait pas à un
    // rechargement — l'or serait dépensé pour rien.
    frappeNiveau: state.frappeNiveau ?? 0,
    elan: state.elan ?? null,
    tir: state.tir ?? null,
    oiseauGarde: state.oiseauGarde ?? null,
    buyMode: state.buyMode ?? 'x1',
    autoRecruitOn: state.autoRecruitOn ?? true,
    repos: state.repos ?? [],
  }
}

// Écriture best-effort : un quota plein ou le mode privé Safari ne doit jamais
// planter le jeu.
export function saveNow(state) {
  if (sealed) return
  try {
    localStorage.setItem(slotKey(slot), JSON.stringify(serialize(state)))
  } catch (_) {
    /* quota / mode privé : échec silencieux */
  }
}

// ---------- EXPORT / IMPORT (V2-16) ----------
//
// Le seul filet contre la perte d'un localStorage. Avec deux couches de
// prestige et 200 succès en jeu, un vidage de cache efface une progression
// irremplaçable — et rien ne permettait de la sortir du navigateur.
//
// Format : un préfixe lisible puis du base64. Le préfixe sert à deux choses —
// reconnaître un texte tronqué au copier-coller, et donner au joueur un indice
// de ce qu'il tient entre les mains plutôt qu'un pavé opaque.
export const EXPORT_PREFIX = 'IDLECRUSADE1:'

// btoa ne gère que du latin-1 ; les noms de biomes et de reliques sont accentués.
function toBase64(str) {
  const bytes = new TextEncoder().encode(str)
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin)
}

function fromBase64(b64) {
  const bin = atob(b64)
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function exportRaw(raw) {
  return EXPORT_PREFIX + toBase64(raw)
}

export function exportSave(state) {
  return exportRaw(JSON.stringify(serialize(state)))
}

const NUMBERS = [
  'gold', 'currentZone', 'wave', 'mobIdx', 'enemyHp', 'bossTicksLeft', 'zonesUnlocked', 'nextReliqueUid',
  'zonesCleared', 'wavesCleared', 'runDepart', 'gloire', 'zonesBattues', 'zonesForcees', 'deepestEver',
  'prestigeCount', 'legendePoints', 'legendeCount', 'legendeDeepest', 'bossKills', 'legendaryFound',
  'wavesTotal', 'critCount', 'activesCast', 'forgeCount', 'fuseCount', 'goldTotal', 'neantCrusades',
  'deepestNoTree', 'savedAt', 'frappeNiveau', 'departChoisi', 'dragonNiveau', 'dragonBoss', 'dragonEcailles',
  'vein',
]
const LISTS = ['repos', 'inventory', 'treeNodes', 'achievements', 'biomesSeen', 'conseil', 'compagnonnages', 'bossFired', 'bossMissed', 'legendTroops', 'exploits', 'legendBiomes']
const MAPS = ['counts', 'cooldowns', 'equipped', 'sceaux', 'troopUpgrades', 'oldDoctrines', 'pantheon']

const isMap = v => typeof v === 'object' && v !== null && !Array.isArray(v)

function wellTyped(data) {
  const all = (keys, test) => keys.every(k => data[k] === undefined || data[k] === null || test(data[k]))
  return all(NUMBERS, Number.isFinite)
    && all(LISTS, Array.isArray)
    && all(MAPS, isMap)
    && Object.values(data.counts ?? {}).every(Number.isFinite)
    && (data.inventory ?? []).every(isMap)
}

// Renvoie { ok: true, data } ou { ok: false, reason } — jamais d'exception :
// l'appelant affiche `reason` au joueur, qui a peut-être collé n'importe quoi.
export function parseImport(text) {
  const raw = String(text ?? '').trim()
  if (!raw) return { ok: false, reason: 'Colle d\'abord un code de sauvegarde.' }
  if (!raw.startsWith(EXPORT_PREFIX)) {
    return { ok: false, reason: 'Ce texte n\'est pas un code Idle Crusade.' }
  }
  let json
  try {
    json = fromBase64(raw.slice(EXPORT_PREFIX.length))
  } catch (_) {
    return { ok: false, reason: 'Code illisible — il a sans doute été tronqué à la copie.' }
  }
  const data = parseSave(json)
  if (!data) return { ok: false, reason: 'Code illisible — il a sans doute été tronqué à la copie.' }
  // Un objet JSON valide mais qui n'est pas une save passerait parseSave sans
  // broncher : on exige au moins un champ de progression reconnaissable.
  const plausible = ['gold', 'counts', 'currentZone', 'zonesUnlocked']
    .some(k => Object.prototype.hasOwnProperty.call(data, k))
  if (!plausible) return { ok: false, reason: 'Ce code ne contient aucune progression.' }
  if (!wellTyped(data)) return { ok: false, reason: 'Code illisible — il a sans doute été tronqué à la copie.' }
  return { ok: true, data }
}

// Ce qu'on montre au joueur avant d'écraser sa partie. Un import est
// irréversible : il doit voir ce qu'il s'apprête à charger.
export function describeSave(data) {
  if (!data) return null
  return {
    zone: Math.max(1, Math.floor(data.currentZone ?? 1)),
    record: Math.max(0, Math.floor(data.deepestEver ?? 0)),
    croisades: Math.max(0, Math.floor(data.prestigeCount ?? 0)),
    legendes: Math.max(0, Math.floor(data.legendeCount ?? 0)),
    succes: Array.isArray(data.achievements) ? data.achievements.length : 0,
  }
}

// Logique de chargement pure (testable sans localStorage).
// Renvoie l'objet migré, ou null si rien / illisible — null = état par défaut.
export function parseSave(raw) {
  if (raw == null) return null              // clé absente (1er lancement)
  let data
  try {
    data = JSON.parse(raw)
  } catch (_) {
    return null                             // JSON corrompu
  }
  if (typeof data !== 'object' || data == null) return null
  return migrate(repairTotals(data))
}

const TOTALS = ['gold', 'goldTotal', 'gloire']

function repairTotals(data) {
  const overflowed = TOTALS.filter(k => data[k] === null || data[k] > Number.MAX_VALUE)
  if (!overflowed.length) return data
  return { ...data, ...Object.fromEntries(overflowed.map(k => [k, clampFinite(Infinity)])) }
}

export function savedMobIdx(data, mobCount) {
  const idx = data?.mobIdx
  return Number.isInteger(idx) && idx >= 0 && idx < mobCount ? idx : null
}

export function savedEnemyHp(data, enemy) {
  const hp = data?.enemyHp
  if (data?.enemyName !== enemy.name) return null
  return Number.isFinite(hp) && hp > 0 && hp <= enemy.hpMax ? hp : null
}

export function loadSave() {
  let raw
  try {
    raw = localStorage.getItem(slotKey(slot))
  } catch (_) {
    return null
  }
  return parseSave(raw)
}

// v1 → v2 : l'ancienne Forge (6 upgrades à niveaux, `metaLevels`) est devenue
// l'Arbre de Gloire (`treeNodes`). On rembourse la Gloire dépensée plutôt que
// d'inventer une équivalence nœud par nœud — le joueur re-dépense où il veut.
// Détail et cas du Champion : migrateFromMetaLevels() dans tree.js.
function migrate(data) {
  const version = data.version ?? 1
  if (version >= SAVE_VERSION) return data
  return { ...data, version: SAVE_VERSION, ...migrateTree(data, version), ...migrateTraining(data) }
}

function migrateTree(data, version) {
  if (version < 2 && data.metaLevels) {
    const { owned, gloire } = migrateFromMetaLevels(data.metaLevels, data.gloire ?? 0)
    return { treeNodes: owned, gloire, metaLevels: undefined, migrated: true }
  }
  const convert = { 2: migrateFromLinearTree, 3: migrateFromConvergentTree, 4: migrateFromTwoLimbTree }[version]
  if (!convert || !Array.isArray(data.treeNodes) || !data.treeNodes.length) return {}
  const { owned, gloire } = convert(data.treeNodes, data.gloire ?? 0)
  return { treeNodes: owned, gloire, migrated: true }
}

function migrateTraining({ troopUpgrades }) {
  if (typeof troopUpgrades !== 'object' || !troopUpgrades || !Object.keys(troopUpgrades).length) return {}
  return { troopUpgrades: migrateTroopUpgrades(troopUpgrades), oldDoctrines: doctrinesFromOldLines(troopUpgrades), migrated: true }
}
