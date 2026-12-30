// Simulateur d'équilibrage — `node scripts/simulate.mjs`
//
// Rejoue la boucle de combat hors navigateur pour mesurer la durée d'un run et
// de ses cycles de prestige (ticket V3-06). Consomme les MÊMES modules que le
// jeu : src/lib/content.js (zones, troupes), economy.js (coûts), prestige.js
// (Gloire, Forge). Aucune valeur d'équilibrage n'est recopiée ici.
//
// Ce qu'il modélise fidèlement : le tick de combat, les PV/or des ennemis, la
// progression vague → boss → zone, la courbe de coût, les effets de la Forge.
//
// Reliques et actifs sont modélisés depuis l'US 27 (options `--no-relics` /
// `--no-actives` pour retrouver l'ancien comportement). Ils ne sont pas
// approchés par une moyenne : les actifs sont joués sur la vraie timeline de
// ticks, les reliques réellement tirées et équipées. Motif : un playtest
// navigateur a mesuré le premier cycle à 10 min 11 là où le simulateur sans eux
// annonce 22 min 18 — un facteur 2,2, pas un détail.
//
// Ce qu'il SIMPLIFIE encore — à garder en tête en lisant les chiffres :
//   - pas de variance de dégâts (le jeu ajoute ±4, d'espérance nulle) ;
//   - joueur parfaitement rationnel qui réinvestit en continu et lance chaque
//     actif dès qu'il est prêt ;
//   - politique d'équipement des reliques volontairement bête : on équipe si le
//     slot est vide ou si le pourcentage est meilleur, sans arbitrer entre un
//     bonus d'or et un bonus de dégâts. Une relique de niche compte au prorata
//     des zones où elle sert, et le joueur n'en change jamais selon la zone ;
//   - la Frappe (US 38) n'est pas modélisée clic par clic : `heroDps` y tient
//     lieu de « joueur présent qui frappe de temps en temps ». C'est un
//     PLANCHER — un joueur qui clique vraiment démarre plus vite que ce que le
//     simulateur annonce, surtout dans les premières secondes d'un run ;
//   - les visiteurs ne sont joués qu'à la demande (option `visiteurs`), et le
//     joueur simulé les attrape tous, chaîne complète comprise : c'est un
//     PLAFOND de ce qu'ils apportent ;
//   - la forge suit le meilleur gain par pièce, une relique d'or comptant pour
//     le revenu qu'elle ajoute ; le sacrifice est joué dès qu'il est possible.
// La fidélité de la boucle est calibrée contre le vrai jeu : voir
// docs/plans/2026-07-27-003-feat-us-15-prestige-balance-plan.md § Calibration.

import { TROOPS, TROOP_ORDER, BASE_DPS, zoneAt } from '../src/lib/content.js'
import { unitCost, bulkCost, maxAffordable } from '../src/lib/economy.js'
import { PRESTIGE_MIN_ZONES, gloireGain, rarityWeights } from '../src/lib/prestige.js'
import { rollRelique, reliqueEffect, equipRelique, forgeCost, maxForgeLevel, sacrificeRelique, fusionsMythiques, forgerMythique, rangeInventory, meltGold, BASE_INVENTORY_CAP, applyRelicMult, relicDamageMult, warCryDurationMult, RELIQUES, RELIQUE_SLOTS } from '../src/lib/reliques.js'
import { ACTIVES, activeTimings, isActiveUnlocked, passiveEffects } from '../src/lib/actives.js'
import { biomeEffects, unlockedBiomes } from '../src/lib/biomes.js'
import { averageHit, BASE_CRIT_CHANCE, BASE_CRIT_MULT } from '../src/lib/combat.js'
import { roleEffects, roleName } from '../src/lib/roles.js'
import { TROOP_ORDER as ORDER } from '../src/lib/content.js'
import { TREE, BRANCHES, treeEffects, isUnlockable, buyNode, isBranchComplete, echoCost, buyEcho } from '../src/lib/tree.js'
import { MILESTONES, milestoneMult, trainingPrice, levelOf, rankOf, nextRankLevel, trainTroop, troopDmgMult, roleUpgradeMult } from '../src/lib/upgrades.js'
import { techniquesOf, techniqueBlow, finished } from '../src/lib/techniques.js'
import { pantheonEffects, legendeGain, LEGENDE_MIN_ZONE } from '../src/lib/legende.js'
import { ACHIEVEMENTS, achievementEffects } from '../src/lib/achievements.js'
import { voeuEffects } from '../src/lib/voeux.js'
import { SERMENTS, SERMENT_IDS, sermentEffects, metaSousSerment, noeudsManquants } from '../src/lib/serments.js'
import { VOIES, voieEffects } from '../src/lib/route.js'
import { wornReliques, haloMult, bannerMult, rageMult, blazeMult, chargeTicks, awakenedHp, reapedHp, drawGolden, featMult, stretchSurge, fanfareSurge } from '../src/lib/wonders.js'
import { zoneDeDepart, butinSaute } from '../src/lib/avant-garde.js'
import { armeeDeDepart, rallier } from '../src/lib/ralliement.js'
import { patineMult } from '../src/lib/patine.js'
import { elanNeuf, elanEffets, elanSuivant, elanTicks } from '../src/lib/elan.js'
import { peutPercher, apresBoss, peutRelacher } from '../src/lib/banniere.js'
import { ecouler, retourner, verreArme, reserveDuSable, reprendre } from '../src/lib/sablier.js'
import { pouvoirsActifs, placesEnPlus } from '../src/lib/pouvoirs.js'
import { FAMILLE_IDS, PALIERS, effetsDeFamille, famillesPortees, piecesDe } from '../src/lib/familles.js'
import { reglesDe, placer, colOuvert, tresorDuBoss, TRESOR_DU_TOUR } from '../src/lib/regles.js'
import { TIR_ZONE, MANCHE_MS, DECOMPTE_MS, tirNeuf, tirGagne, tirMult, tirSuivant, tirRecharge, tirPret } from '../src/lib/tir.js'
import { VISITEURS, COLOMBE_MAX, PREMIER_VISITEUR, attenteTicks, premierDelaiTicks, choisirVisiteur, revenuParSeconde, butinOie, butinColombe } from '../src/lib/visiteur.js'
import { COMPAGNONNAGES, compagnonnageMult, compagnonnageReuni, buyCompagnonnage } from '../src/lib/compagnonnages.js'
import { frappeDamage, frappePrice, FRAPPE_MAX } from '../src/lib/frappe.js'
import { RYTHME_NEUF, BATTEMENT_MS, jugerFrappe, laisserFiler, degatsDuClic, bonusCritique } from '../src/lib/rythme.js'
import { TELEGRAPHS, TELEGRAPH_THRESHOLDS, BREACH_TICKS, BREACH_DMG_MULT, bossDebuffs } from '../src/lib/boss.js'

export const TICK_MS = 800
export const SCEAUX_BANNIERE = { pelerin: 15, mains: 17, solde: 17 }
export const STRATEGIES_BANNIERE = ['premier', 'mur']
const MAX_TICKS = 20_000_000   // garde-fou anti-boucle infinie

// --- Aléa reproductible ------------------------------------------------------
// Les reliques introduisent du hasard, donc un run n'est plus une valeur mais
// une distribution. Un générateur à graine rend chaque mesure rejouable, et
// permet de moyenner sur plusieurs graines au lieu de conclure sur un coup de
// chance — c'est précisément ce que la mesure navigateur ne savait pas faire.
function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// --- Actifs ------------------------------------------------------------------
// Joués sur la vraie timeline : chaque actif a une durée et un cooldown en
// ticks, et le joueur simulé le relance dès qu'il est prêt. Pas de moyenne
// d'uptime : la Percée qui tombe pendant un boss blindé ne vaut pas la même
// chose qu'étalée uniformément.
function freshActives() {
  return ACTIVES.reduce((acc, a) => ({ ...acc, [a.id]: { left: 0, cd: 0 } }), {})
}

function tickActives(act, zonesUnlocked, timingOpts, metaActives = []) {
  for (const a of ACTIVES) {
    const s = act[a.id]
    if (s.left > 0) s.left -= 1
    if (s.cd > 0) s.cd -= 1
    if (s.left <= 0 && s.cd <= 0 && isActiveUnlocked(a.id, zonesUnlocked, metaActives)) {
      const { durationMs, cooldownMs } = activeTimings(a.id, timingOpts)
      s.left = Math.max(1, Math.round(durationMs / TICK_MS))
      s.cd = Math.max(1, Math.round(cooldownMs / TICK_MS))
    }
  }
}

function currentActiveEffects(act) {
  let dmgMult = 1, goldMult = 1, critBonus = 0, ignoreArmor = false
  for (const a of ACTIVES) {
    if (act[a.id].left <= 0) continue
    if (a.effect.dmgMult) dmgMult *= a.effect.dmgMult
    if (a.effect.burstHits) dmgMult *= 1 + a.effect.burstHits
    if (a.effect.goldMult) goldMult *= a.effect.goldMult
    if (a.effect.critBonus) critBonus += a.effect.critBonus
    if (a.effect.ignoreArmor) ignoreArmor = true
  }
  return { dmgMult, goldMult, critBonus, ignoreArmor }
}

// --- Reliques ----------------------------------------------------------------
// Un drop garanti par boss, tiré avec les poids de rareté que l'Arbre améliore.
// Politique d'équipement assumée simple (cf. préambule) : slot vide, ou
// pourcentage brut supérieur.
let LIMITED_SLOTS = null
// La Patine (US 40) mûrit à l'horloge murale. Le simulateur tient un temps
// simulé en ticks : on le convertit en ms pour réutiliser la VRAIE fonction du
// jeu plutôt que d'en réécrire une approximation qui dériverait.
// Forçage de la Patine pour le banc de mesure. Nécessaire, parce qu'elle est
// INMESURABLE dans un run : +1,25 %/heure, alors qu'un run dure des minutes.
// Elle n'existe qu'entre les sessions — la modéliser tick par tick est juste,
// mais ne dira jamais rien. Pour connaître son plafond, il faut l'imposer.
let PATINE_FORCEE = null
let SANS_RELIQUES = false
function relicTotals(equipped, eff, legRelicMult = 1, nowTick = 0) {
  if (SANS_RELIQUES) return { effects: [], gold: 0, crit: 0, warCry: 1 }
  // treeEffects() expose relicEffectMult, PAS relicPct/relicMult (qui sont les clés
  // d'effet des NŒUDS, pas de l'agrégat). Lire les mauvaises laissait le boost à 1 :
  // la branche Reliques était mesurée avec son effet principal éteint, et paraissait
  // faible pour cette seule raison.
  const boost = (eff.relicEffectMult ?? 1) * legRelicMult
  const effects = []
  for (const slot of (LIMITED_SLOTS ?? RELIQUE_SLOTS)) {
    const r = equipped[slot]
    if (!r) continue
    const e = reliqueEffect(r.defId, r.rarity, r.level ?? 0)
    if (!e) continue
    const patine = PATINE_FORCEE ?? patineMult((r.equippedAtTick ?? 0) * TICK_MS, nowTick * TICK_MS)
    effects.push(applyRelicMult(e, patine * boost))
  }
  const somme = type => effects.filter(e => e.type === type).reduce((s, e) => s + e.pct, 0)
  return { effects, gold: somme('gold'), crit: somme('crit'), warCry: warCryDurationMult(effects) }
}

const PARTS = {}
function partUtile(e, biomeId) {
  if (e.type === 'warcry') {
    const { durationMs, cooldownMs } = activeTimings('warcry')
    return durationMs / (cooldownMs + durationMs)
  }
  if (!e.contre) return 1
  const cle = `${biomeId}:${e.contre}`
  if (PARTS[cle] === undefined) {
    PARTS[cle] = mean([1, 2, 3, 4, 5].map(n => {
      const z = zoneAt(n, biomeId, 1)
      const mobs = Array.from({ length: z.waves - 1 }, (_, i) => z.mobs[i % z.mobs.length])
      const pv = cibles => cibles.reduce((s, m) => s + m.hpMax, 0)
      const vises = e.contre === 'boss' ? [z.boss] : [...mobs, z.boss].filter(m => m.type === e.contre)
      return pv(vises) / pv([...mobs, z.boss])
    }))
  }
  return PARTS[cle]
}

export function ramasser(state, eff, rolled, nowTick = 0) {
  const val = r => {
    const e = r && reliqueEffect(r.defId, r.rarity, r.level ?? 0)
    return e ? e.pct * partUtile(e, state.biomeId) + (r.rarity === 'mythique' ? 1e9 : 0) : -1
  }
  const ranger = (arrivals, cap) => {
    const range = rangeInventory(state.inventory, arrivals, cap, state.nextUid)
    state.inventory = range.inventory
    state.nextUid = range.nextUid
    state.gold += meltGold(range.melted, eff.meltMult ?? 1)
  }
  const cap = BASE_INVENTORY_CAP + (eff.invCapBonus ?? 0)
  ranger(rolled.map(r => ({ ...r, uid: state.nextUid++, level: 0 })), cap)
  for (;;) {
    const mieux = state.inventory.find(r => val(r) > val(state.equipped[RELIQUES[r.defId].slot]))
    if (!mieux) return
    const worn = state.equipped[RELIQUES[mieux.defId].slot]
    const res = equipRelique(state.inventory, state.equipped, { ...mieux, equippedAtTick: nowTick })
    state.equipped = res.equipped
    state.inventory = res.inventory.filter(r => r.uid !== worn?.uid)
    ranger(worn ? [worn] : [], Infinity)
  }
}

function puissance(state, eff, fx) {
  const pese = type => fx.effects.filter(e => e.type === type).reduce((s, e) => s + e.pct * partUtile(e, state.biomeId), 0)
  return dpsOf(state, eff, null, { ...NO_BONUS, relicDmg: pese('dmg'), relicCrit: fx.crit })
    * (1 + fx.gold / 100) * (1 + pese('warcry') / 100)
}

function forgeOption(state, eff, slot, plafondPrix = Infinity, puissanceActuelle = () => puissance(state, eff, state.relicFx)) {
  const relic = state.equipped[slot]
  if (!state.forge || !relic) return null
  const level = relic.level ?? 0
  const cost = forgeCost(relic.rarity, level, maxForgeLevel(state.record))
  if (cost === null || cost > plafondPrix) return null
  const equipped = { ...state.equipped, [slot]: { ...relic, level: level + 1 } }
  const relicFx = relicTotals(equipped, eff, state.relicMult, state.tick)
  const gain = puissance(state, eff, relicFx) / puissanceActuelle() - 1
  return gain > 0 ? { kind: 'forge', cost, gain, equipped, relicFx } : null
}

function appliquerForge(state, option) {
  state.equipped = option.equipped
  state.relicFx = option.relicFx
  state.spentOnForge += option.cost
}

const amasse = state => state.mythique === 'prudent' || state.mythique === 'libre'

function sacrifier(state) {
  if (!state.forge) return
  for (const slot of RELIQUE_SLOTS) {
    for (;;) {
      if (amasse(state) && state.equipped[slot]?.rarity !== 'mythique') break
      const res = sacrificeRelique(state.equipped[slot], state.inventory, maxForgeLevel(state.record))
      if (!res) break
      state.inventory = res.inventory
      state.equipped = { ...state.equipped, [slot]: res.relic }
      state.sacrifices += 1
    }
  }
}

function fusionner(state, nowTick) {
  if (!amasse(state)) return
  const valeur = fusion => {
    const effet = reliqueEffect(fusion.defId, 'legendaire', 0)
    return effet.pct * partUtile(effet, state.biomeId)
  }
  for (const slot of RELIQUE_SLOTS) {
    const porte = state.equipped[slot]
    if (porte?.rarity === 'mythique') continue
    const [choix] = fusionsMythiques(state.inventory, state.equipped)
      .filter(f => f.slot === slot && (state.mythique === 'libre' || !porte || f.portee))
      .sort((a, b) => valeur(b) - valeur(a))
    if (!choix) continue
    const fondue = forgerMythique(state.inventory, state.equipped, choix.defId, state.nextUid++)
    const { inventory, equipped } = fondue.portee
      ? fondue
      : equipRelique(fondue.inventory, fondue.equipped, { ...fondue.relic, equippedAtTick: nowTick })
    state.inventory = inventory
    state.equipped = equipped
  }
}

function famillesImposees(famille = 'sans', palier = 4, serment = null) {
  const ids = sermentEffects(serment).sansReliques || famille === 'sans' ? []
    : famille === 'toutes' ? FAMILLE_IDS : [famille].flat()
  return effetsDeFamille(ids.map(id => ({ id, palier })))
}

function pouvoirsDe(state) {
  if (state.mythique === 'sans') return new Set()
  const portees = state.mythique === 'imposes'
    ? Object.fromEntries(RELIQUE_SLOTS.map(slot => [slot, { rarity: 'mythique' }]))
    : state.equipped
  return pouvoirsActifs(portees, LIMITED_SLOTS ?? RELIQUE_SLOTS, state.serment)
}

function transmettre({ state }) {
  return {
    equipped: state.equipped,
    inventory: state.inventory,
    nextUid: state.nextUid,
    record: state.record,
    frappe: state.frappe,
  }
}

function fmtDuration(ticks) {
  const s = Math.round(ticks * TICK_MS / 1000)
  if (s < 90) return `${s} s`
  const m = Math.floor(s / 60)
  if (m < 90) return `${m} min ${String(s % 60).padStart(2, '0')} s`
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`
}

// Politique d'investissement : à chaque tick, dépenser l'or là où il rapporte le
// plus de dps par pièce — en RECRUTANT ou en AMÉLIORANT. C'est ce qui permet de
// vérifier que les deux leviers coexistent : si améliorer dominait toujours,
// recruter deviendrait décoratif (et inversement).
let SANS_PALIERS = []
function tierMult(state, id, count) {
  const mult = troopDmgMult(state.upgrades, id, count)
  return SANS_PALIERS.includes(id) ? mult / milestoneMult(count) : mult
}

function dpsGainOfRecruit(state, eff, bio, id, bruteActuelle = () => troupeBrute(state)) {
  const t = TROOPS[id]
  const before = state.counts[id]
  const cost = unitCost(t.baseCost, before, eff.costMult * bio.troopCostMult * VOW_COST)
  if (cost > state.gold) return null
  const gain = state.compagnonnages.length || limiteDe(state)
    ? troupeBrute({ ...state, counts: { ...state.counts, [id]: before + 1 } }) - bruteActuelle()
    : t.dps * ((before + 1) * tierMult(state, id, before + 1) - before * tierMult(state, id, before))
  return { kind: 'recruit', id, cost, ratio: gain / cost }
}

function dpsGainOfTraining(state, eff, id, dpsActuel = () => dpsOf(state, eff)) {
  if (!state.counts[id]) return null
  const level = levelOf(state.upgrades, id)
  const price = trainingPrice(level, TROOPS[id].baseCost)
  if (price === null || price > state.gold) return null
  const gain = dpsOf({ ...state, upgrades: { ...state.upgrades, [id]: level + 1 } }, eff) - dpsActuel()
  return { kind: 'upgrade', id, cost: price, ratio: gain / price }
}

function trainingSteps(state, id) {
  const level = levelOf(state.upgrades, id)
  const steps = []
  let cost = 0
  for (let to = level + 1; to <= (nextRankLevel(level) ?? level); to++) {
    cost += trainingPrice(to - 1, TROOPS[id].baseCost)
    if (to === level + 1 || to === nextRankLevel(level)) steps.push({ to, cost })
  }
  return steps
}

function troupeBrute(state) {
  const limite = limiteDe(state)
  return Math.max(...campsPossibles(state, limite).map(repos => {
    const alignes = placer(state.counts, limite, repos)
    return TROOP_ORDER.reduce((s, id) => s + alignes[id] * TROOPS[id].dps * tierMult(state, id, state.counts[id])
      * compagnonnageMult(state.compagnonnages, id, state.counts), 0)
  }))
}

function compagnonnagesOuverts(state) {
  if (!state.liens) return []
  return COMPAGNONNAGES.filter(c => !state.compagnonnages.includes(c.id) && compagnonnageReuni(c.id, state.counts)
    && c.troupes.every(t => !BANNED.includes(t)))
}

function lier(state, id) {
  const res = buyCompagnonnage(state.compagnonnages, id, state.gold, state.counts)
  if (!res) return
  state.gold = res.gold
  state.compagnonnages = res.compagnonnages
  state.liensAchetes.push({ id, zone: state.zonesUnlocked, ticks: state.tick })
}

const unique = calcul => {
  let valeur
  return () => valeur ??= calcul()
}

let BANNED = []
let VOW_COST = 1
function invest(state, eff, bio) {
  for (;;) {
    if (state.liens === 'empresse') for (const c of compagnonnagesOuverts(state)) lier(state, c.id)
    const options = []
    const dpsActuel = unique(() => dpsOf(state, eff))
    const bruteActuelle = unique(() => troupeBrute(state))
    const puissanceActuelle = unique(() => puissance(state, eff, state.relicFx))
    for (const c of compagnonnagesOuverts(state)) {
      if (c.price > state.gold) continue
      const gain = dpsOf({ ...state, compagnonnages: [...state.compagnonnages, c.id] }, eff) - dpsActuel()
      if (gain > 0) options.push({ kind: 'lien', id: c.id, cost: c.price, ratio: gain / c.price })
    }
    for (const id of TROOP_ORDER) {
      const t = TROOPS[id]
      if (state.zonesUnlocked < t.unlockZone) continue
      if (BANNED.includes(id)) continue
      if (t.requiresMeta && !eff.troopsUnlocked.includes(t.requiresMeta)) continue
      const r = dpsGainOfRecruit(state, eff, bio, id, bruteActuelle)
      if (r && (r.ratio > 0 || !limiteDe(state))) options.push(r)
      const u = dpsGainOfTraining(state, eff, id, dpsActuel)
      if (u) options.push(u)
    }
    for (const slot of (LIMITED_SLOTS ?? RELIQUE_SLOTS)) {
      const f = forgeOption(state, eff, slot, state.gold, puissanceActuelle)
      if (f) options.push({ ...f, ratio: f.gain * dpsActuel() / f.cost })
    }
    if (!options.length) return
    options.sort((a, b) => b.ratio - a.ratio)
    const best = options[0]
    if (best.kind === 'lien') {
      lier(state, best.id)
    } else if (best.kind === 'forge') {
      state.gold -= best.cost
      appliquerForge(state, best)
    } else if (best.kind === 'upgrade') {
      const res = trainTroop(state.upgrades, best.id, state.gold, TROOPS[best.id].baseCost)
      state.gold = res.gold
      state.upgrades = res.troopUpgrades
      state.spentOnUpgrades = (state.spentOnUpgrades ?? 0) + best.cost
    } else {
      const t = TROOPS[best.id]
      const prix = eff.costMult * bio.troopCostMult * VOW_COST
      const { count, cost } = limiteDe(state)
        ? { count: 1, cost: unitCost(t.baseCost, state.counts[best.id], prix) }
        : maxAffordable(t.baseCost, state.counts[best.id], state.gold, prix)
      if (count === 0) return
      state.gold -= cost
      state.counts[best.id] += count
    }
  }
}

function investPatiently(state, eff, bio, ticks) {
  const costMult = eff.costMult * bio.troopCostMult * VOW_COST
  for (;;) {
    const income = Math.max(1, state.goldEarned / Math.max(1, ticks))
    const dpsNow = dpsOf(state, eff)
    let best = null
    const consider = (cost, next, apply, gain = dpsOf({ ...state, ...next }, eff) / dpsNow - 1) => {
      if (!(gain > 0)) return
      const payback = Math.max(0, cost - state.gold) / income + cost / (income * gain)
      if (!best || payback < best.payback) best = { payback, cost, apply }
    }
    for (const id of TROOP_ORDER) {
      const t = TROOPS[id]
      if (state.zonesUnlocked < t.unlockZone || BANNED.includes(id)) continue
      if (t.requiresMeta && !eff.troopsUnlocked.includes(t.requiresMeta)) continue
      const owned = state.counts[id]
      const nextStep = MILESTONES.find(m => m > owned)
      for (const n of new Set([1, nextStep ? nextStep - owned : 1])) {
        const counts = { ...state.counts, [id]: owned + n }
        consider(bulkCost(t.baseCost, owned, n, costMult), { counts }, () => { state.counts = counts })
      }
      for (const { to, cost } of trainingSteps(state, id)) {
        const upgrades = { ...state.upgrades, [id]: to }
        consider(cost, { upgrades }, () => { state.upgrades = upgrades })
      }
    }
    for (const c of compagnonnagesOuverts(state)) {
      const compagnonnages = [...state.compagnonnages, c.id]
      consider(c.price, { compagnonnages }, () => {
        state.compagnonnages = compagnonnages
        state.liensAchetes.push({ id: c.id, zone: state.zonesUnlocked, ticks: state.tick })
      })
    }
    for (const slot of (LIMITED_SLOTS ?? RELIQUE_SLOTS)) {
      const f = forgeOption(state, eff, slot)
      if (f) consider(f.cost, null, () => appliquerForge(state, f), f.gain)
    }
    if (!best || best.cost > state.gold) return
    state.gold -= best.cost
    best.apply()
  }
}

function recordUnlocks(trace, state, seen, zone, wave, ticks) {
  for (const id of TROOP_ORDER) {
    const count = state.counts[id]
    if (count > 0 && !seen[id]) trace.events.push({ zone, wave, ticks, kind: 'tier', id })
    for (const m of MILESTONES) {
      if (count >= m && (seen[id] ?? 0) < m) trace.events.push({ zone, wave, ticks, kind: 'palier', id, seuil: m })
    }
    seen[id] = count
    const rang = rankOf(state.upgrades, id)
    if (rang > (seen[`rang-${id}`] ?? 0)) trace.events.push({ zone, wave, ticks, kind: 'rang', id, rang })
    seen[`rang-${id}`] = rang
  }
}

const PART_DE_L_ARMURE = 0.05
const PART_DES_BOSS = 0.25
function esperanceTechniques({ volley, opener, finish, judgment }) {
  return (volley ? 1 + 1 / volley.value : 1)
    * (opener ? 1 + PART_DE_L_ARMURE * opener.value : 1)
    * (finish ? 1 / (1 - finish.value / 100) : 1)
    * (judgment ? 1 + PART_DES_BOSS * judgment.value / 100 : 1)
}

// Dégâts moyens par tick, formule identique à celle du jeu : affinités par tier,
// armure de la cible, espérance de critique. `enemy` peut être absent (mesure de
// dps nominal hors combat).
// goldMult DOIT y figurer : sans lui, goldFx vaut undefined, l'or gagné devient
// NaN, et maxAffordable() boucle à l'infini puisque `next > NaN` est toujours faux.
const TELEGRAPH_IDS_SIM = Object.keys(TELEGRAPHS)
const NO_DEBUFF = { armorPts: 0, dmgTakenMult: 1, goldMult: 1, critMult: 1 }
const NO_BONUS = { relicDmg: 0, relicCrit: 0, critMultFactor: 1, act: { dmgMult: 1, goldMult: 1, critBonus: 0, ignoreArmor: false } }
const CHOIX_DU_CAMP = Array.from({ length: 2 ** TROOP_ORDER.length - 1 }, (_, masque) => TROOP_ORDER.filter((_, i) => masque & (1 << i)))

const limiteDe = state => reglesDe(state.zone ?? 1, state.serment,
  { ...state.marche, placesEnPlus: placesEnPlus(state.pouvoirs ?? new Set()) }).limite
const effectif = counts => TROOP_ORDER.reduce((somme, id) => somme + counts[id], 0)

function campsPossibles(state, limite) {
  if (state.repos !== 'meilleur') return [state.repos ?? []]
  const deborde = limite && TROOP_ORDER.reduce((s, id) => s + state.counts[id], 0) > limite
  return deborde ? CHOIX_DU_CAMP : [[]]
}

function alignesDe(state, eff, enemy = null) {
  const limite = limiteDe(state)
  const choix = campsPossibles(state, limite).map(repos => placer(state.counts, limite, repos))
  if (choix.length === 1) return choix[0]
  const force = choix.map(alignes => dpsOf(state, eff, enemy, { ...NO_BONUS, alignes }))
  return choix[force.indexOf(Math.max(...force))]
}

function dpsOf(state, eff, enemy = null, bonus = NO_BONUS) {
  const alignes = bonus.alignes ?? alignesDe(state, eff, enemy)
  const troopDps = {}
  for (const id of TROOP_ORDER) {
    troopDps[id] = alignes[id] * TROOPS[id].dps * tierMult(state, id, state.counts[id])
      * compagnonnageMult(state.compagnonnages, id, state.counts) * (bonus.surge ?? 1)
  }
  // Les rôles de composition comptent : ils modifient chance et puissance des
  // critiques, la pénétration, et les dégâts d'armée.
  const rangs = {}
  for (const id of ORDER) rangs[id] = roleUpgradeMult(state.upgrades, id)
  const roles = roleEffects(alignes, rangs)
  const coup = {
    heroDps: bonus.hero ?? BASE_DPS,
    troopDps: bonus.sansTroupes ? {} : troopDps,
    enemyType: enemy?.type ?? null,
    armorPct: bonus.act.ignoreArmor ? 0 : (enemy?.armor ?? 0),
    critChancePct: BASE_CRIT_CHANCE + roles.critChance + (eff.critChanceBonus ?? 0)
                   + bonus.relicCrit + bonus.act.critBonus,
    critMult: BASE_CRIT_MULT + roles.critMultBonus + (eff.critMultBonus ?? 0),
    critMultFactor: bonus.critMultFactor ?? 1,
    armorPen: roles.armorPen,
    globalMult: eff.dmgMult * (1 + roles.armyDmgPct / 100)
                * (1 + bonus.relicDmg / 100) * bonus.act.dmgMult,
  }
  const critique = { ...coup, critChancePct: Math.max(100, coup.critChancePct) }
  if (enemy) return averageHit(bonus.sureCrit ? critique : coup)
  const techniques = techniquesOf(alignes, state.upgrades)
  const part = techniques.sureCrit ? 1 / techniques.sureCrit.value : 0
  return ((1 - part) * averageHit(coup) + (part && part * averageHit(critique))) * esperanceTechniques(techniques)
}

function tirerVisiteur(alea, visiteurs, exclus) {
  if (visiteurs === 'anciens') return alea < 0.6 ? 'oie' : alea < 0.9 || exclus.includes('heron') ? 'corbeau' : 'heron'
  return choisirVisiteur(alea, exclus)
}

export const JOUEURS = {
  absent: { nom: 'ne clique jamais' },
  avant: { nom: 'un clic par seconde, avant le rythme', clicsParSeconde: 1 },
  occasionnel: { nom: 'en rythme de temps en temps', gigueMs: 120, oubli: 0.1, joue: 30, pause: 90 },
  parfait: { nom: 'parfait sans relâche', gigueMs: 0, oubli: 0, joue: 1, pause: 0 },
}
const PART_OR_FRAPPE = 0.2

function gigue(alea) {
  return Math.sqrt(-2 * Math.log(1 - alea())) * Math.cos(2 * Math.PI * alea())
}

function joueurDeRythme(joueur, seed, { silence, remplissage }) {
  const alea = mulberry32(seed * 71 + 5)
  let rythme = RYTHME_NEUF
  return {
    seul: Boolean(joueur.joue),
    points: () => rythme.points,
    battre(tick, record, coups) {
      const repere = tick * BATTEMENT_MS
      rythme = laisserFiler(rythme, repere, 1, silence)
      if (joueur.clicsParSeconde) return coups.clic * joueur.clicsParSeconde * BATTEMENT_MS / 1000
      const pause = coups.armee > 0 && tick % (joueur.joue + joueur.pause) >= joueur.joue
      if (!joueur.joue || pause || alea() < joueur.oubli) return 0
      const verdict = jugerFrappe(rythme, repere + BATTEMENT_MS + joueur.gigueMs * gigue(alea), repere, record, remplissage)
      rythme = verdict.rythme
      return degatsDuClic({ ...verdict, points: rythme.points, base: coups.clic, armee: coups.armee })
        + verdict.effets.reduce((s, e) => s + coups[e.id] * e.armeePct / 100, 0)
    },
  }
}

// Joue un run jusqu'à avoir clear `targetZone`. Renvoie les ticks écoulés et
// le détail par zone. `buy` à false = mesure la boucle de combat seule (calibration).
// Échos courants du run simulé (le déversoir de fin de partie).
let ECHOES = {}
const RETOUR_MS = 3500
const MANCHE_TICKS = Math.round((DECOMPTE_MS + MANCHE_MS + RETOUR_MS) / TICK_MS)
export function runUntilZoneCleared(treeNodes = [], targetZone = 5, buy = true, echoes = {}, biomeId = 'croisade', opts = {}) {
  const { relics = true, actives = true, seed = 1, pantheon = {}, maxTicks = MAX_TICKS } = opts
  // La Légende multiplie PAR-DESSUS l'Arbre : c'est une couche au-dessus,
  // pas une branche de plus.
  const pan = pantheonEffects(pantheon)
  const vow = voeuEffects(opts.voeu ?? null)
  // Les succès majorent les mêmes quatre stats. `achievements: 'all'` mesure le
  // pire cas d'empilement — catalogue complet — pour vérifier que « léger » le reste.
  const ach = opts.achievements === 'all'
    ? achievementEffects(ACHIEVEMENTS.map(a => a.id))
    : achievementEffects(opts.achievements ?? [])
  const leg = {
    dmgMult: pan.dmgMult * ach.dmgMult,
    goldMult: pan.goldMult * ach.goldMult * vow.goldMult,
    relicMult: pan.relicMult * ach.relicMult * vow.relicMult,
    gloireMult: pan.gloireMult * ach.gloireMult * vow.gloireMult,
  }
  // Le Vœu de Silence coupe les actifs et, en échange, en rend une fraction
  // permanente. Le Vœu du Nombre interdit des tiers.
  const muet = vow.mute
  const passif = vow.passiveActivePct / 100
  const rng = mulberry32(seed)
  // Vœu d'Errance : le biome est tiré au sort. Le modéliser est indispensable —
  // sans ça on mesurerait son bonus de Gloire SANS son coût, et il paraîtrait
  // gratuit. Un tirage peut tomber sur le Néant, qui supprime le butin.
  if (vow.randomBiome) {
    const choix = unlockedBiomes(PRESTIGE_MIN_ZONES * 3)
    biomeId = choix[Math.floor(rng() * choix.length)]?.id ?? biomeId
  }

  PATINE_FORCEE = opts.patine ?? null
  ECHOES = echoes
  const bio = biomeEffects(biomeId)
  // La Route (US 41) : une voie tenue sur tout le run. Ce n'est pas ce que fait
  // le jeu (un carrefour par zone), mais c'est la mesure qui nous intéresse —
  // l'effet PUR d'une voie, sans qu'un tirage la dilue.
  const route = voieEffects(opts.voie ?? 'directe')
  // Fraction de télégraphes contrés. Le jeu punit un contre raté ; ne pas le
  // modéliser rendait le simulateur optimiste sur les boss.
  const contre = opts.contre ?? 1
  const eff = metaSousSerment(opts.serment, treeEffects(treeNodes, ECHOES))
  SANS_RELIQUES = sermentEffects(opts.serment).sansReliques
  const timingOpts = {
    cooldownMult: eff.cooldownMult ?? 1,
    biomeWarCryDurMult: bio.warCryDurMult ?? 1,
    biomeWarCryCdMult: bio.warCryCdMult ?? 1,
  }
  // Miroir de doPrestige() : l'Arbre paie le démarrage du run.
  BANNED = vow.bannedTiers
  VOW_COST = vow.costMult
  SANS_PALIERS = opts.sansPaliers ?? []
  const buyNow = opts.politique === 'epargnant'
    ? (s, e, b, t) => investPatiently(s, e, b, t)
    : (s, e, b) => invest(s, e, b)
  const trace = opts.trace ?? null
  const seen = {}
  LIMITED_SLOTS = vow.relicSlots ? RELIQUE_SLOTS.slice(0, vow.relicSlots) : null
  const state = {
    gold: eff.startGold,
    counts: armeeDeDepart(opts.depart ?? 1, eff),
    zonesUnlocked: 1,
    zone: 1,
    serment: opts.serment ?? null,
    repos: opts.repos ?? [],
    auCamp: 0,
    retournements: 0,
    marche: route,
    zonesCleared: 0,
    wavesCleared: 0,
    goldEarned: 0,
    upgrades: {},
    compagnonnages: [],
    liens: opts.compagnonnages ?? true,
    liensAchetes: [],
    // Les reliques sont conservées à la Croisade : le cycle suivant les reçoit
    // via opts.carry, sinon on repart nu.
    inventory: opts.carry?.inventory ?? [],
    equipped: opts.carry?.equipped ?? RELIQUE_SLOTS.reduce((a, s) => ({ ...a, [s]: null }), {}),
    nextUid: opts.carry?.nextUid ?? 1,
    record: opts.carry?.record ?? 0,
    forge: opts.forge ?? relics,
    relicMult: leg.relicMult,
    biomeId,
    mythique: opts.mythique ?? 'prudent',
    pouvoirs: new Set(),
    spentOnForge: 0,
    sacrifices: 0,
    tick: 0,
    elan: null,
    degats: 0,
    degatsClic: 0,
    frappe: opts.carry?.frappe ?? 0,
    degatsElan: 0,
    tir: tirNeuf(),
    manches: 0,
    degatsTir: 0,
    orElan: 0,
    orVisiteur: 0,
    garde: null,
    visites: [],
    perches: {},
    relaches: {},
  }
  fusionner(state, 0)
  state.pouvoirs = pouvoirsDe(state)
  let reserve = 0
  const banniere = opts.banniere ?? null
  let bossChoisi = null
  const visiteurs = opts.visiteurs ?? null
  const vrng = mulberry32(seed * 31 + 7)
  const mrng = mulberry32(seed * 53 + 11)
  const portees = () => SANS_RELIQUES ? [] : wornReliques(state.equipped, LIMITED_SLOTS ?? RELIQUE_SLOTS)
  const auButin = () => wornReliques(state.equipped, LIMITED_SLOTS ?? RELIQUE_SLOTS)
  const familles = famillesImposees(opts.famille, opts.famillePieces, opts.serment)
  const frappeur = opts.joueur ? joueurDeRythme(JOUEURS[opts.joueur], seed, familles) : null
  const delaiVisite = tirage => attenteTicks(tirage, TICK_MS, eff.lurePct, familles.attenteMult)
  let derniereCharge = 0
  let battement = 0
  let surplus = 0
  let filon = 0
  let exploits = 0
  let premier = visiteurs === 'tous' && !opts.carry && !treeNodes.length
  let attente = premier ? premierDelaiTicks(TICK_MS) : delaiVisite(vrng())
  const act = freshActives()
  let manche = 0
  function viser() {
    if (manche > 0) {
      manche -= 1
      if (manche > 0) return
      state.tir = tirGagne(state.tir, opts.tir, TICK_MS)
      state.manches += 1
      return
    }
    state.tir = tirRecharge(state.tir, 1)
    if (tirPret(state.tir)) manche = MANCHE_TICKS
  }
  state.relicFx = relicTotals(state.equipped, eff, leg.relicMult, 0)
  const perZone = []
  let ticks = 0
  let zoneStartTick = 0

  const depart = opts.depart ?? 1
  if (depart > 1) {
    state.zonesUnlocked = depart
    state.zonesCleared = depart - 1
    state.gold += Math.floor(butinSaute(depart, biomeId) * eff.goldMult * bio.rewardMult * bio.goldMult
                             * (1 + state.relicFx.gold / 100) * leg.goldMult)
  }

  const recompense = base => Math.floor(base * eff.goldMult * bio.rewardMult * bio.goldMult
    * (1 + state.relicFx.gold / 100) * leg.goldMult * route.goldMult * (opts.orMult ?? 1))

  function encaisser(or) {
    state.gold += or
    state.goldEarned += or
    state.orVisiteur += or
  }

  function liberer(id) {
    if (VISITEURS[id].elan) state.elan = stretchSurge(elanNeuf(VISITEURS[id].elan, TICK_MS), eff.surgePct)
    else for (const s of Object.values(act)) s.cd = 0
  }

  const actifsDebloques = () => ACTIVES
    .filter(x => actives && !muet && isActiveUnlocked(x.id, state.zonesUnlocked, eff.activesUnlocked))
    .map(x => ({ ready: act[x.id].cd <= 0 }))

  function cestLeMoment(ticksRestants) {
    if (!peutRelacher(state.garde, actifsDebloques())) return false
    const elan = VISITEURS[state.garde].elan
    if (elan === 'marche') return ticksRestants <= elanTicks(elan, TICK_MS)
    if (elan !== 'ban') return true
    const cri = act.warcry
    return cri.left > 0 || cri.cd <= 0 || cri.cd >= ticksRestants
  }

  function jouerLaBanniere(ecoules, ticksRestants) {
    const duree = elanTicks(VISITEURS[state.garde].elan ?? 'ban', TICK_MS)
    bossChoisi ??= banniere === 'premier' || ecoules + ticksRestants > duree
    if (!bossChoisi || !cestLeMoment(ticksRestants)) return
    const id = state.garde
    state.garde = null
    state.relaches[id] = (state.relaches[id] ?? 0) + 1
    liberer(id)
  }

  function visiter(z, a) {
    const exclus = [muet && 'corbeau', (!relics || bio.relicDrops <= 0) && 'heron']
    const id = premier ? PREMIER_VISITEUR : tirerVisiteur(vrng(), visiteurs, exclus.filter(Boolean))
    premier = false
    const revenu = revenuParSeconde(z.mobs.map(m => ({
      or: recompense(m.gold),
      pv: Math.round(m.hpMax * bio.hpMult * route.hpMult),
      coup: dpsOf(state, eff, m, { ...NO_BONUS, relicDmg: (relicDamageMult(state.relicFx.effects, m.type, false) - 1) * 100,
        relicCrit: state.relicFx.crit, act: { ...NO_BONUS.act, dmgMult: leg.dmgMult } }),
    })), TICK_MS)
    const reference = recompense(z.mobs[0].gold)
    state.visites.push([state.tick, id])
    if (banniere && peutPercher(id, { sceaux: SCEAUX_BANNIERE, serment: opts.serment, garde: state.garde })) {
      state.garde = id
      state.perches[id] = (state.perches[id] ?? 0) + 1
      bossChoisi = null
    } else if (VISITEURS[id].elan || id === 'corbeau') liberer(id)
    else if (id === 'oie') encaisser(butinOie(revenu, reference))
    else if (id === 'heron') {
      ramasser(state, eff, [rollRelique(vrng, rarityWeights((eff.qualityLevel ?? 0) + (bio.qualityBonus ?? 0) + vow.qualityLevel), auButin())], state.tick)
      state.relicFx = relicTotals(state.equipped, eff, leg.relicMult, state.tick)
    } else {
      for (let rang = 1; rang <= COLOMBE_MAX; rang++) encaisser(butinColombe(revenu, reference, rang))
    }
  }

  run: for (let zone = depart; zone <= targetZone; zone++) {
    const z = zoneAt(zone, biomeId, bio.waveMult * route.waveMult)
    state.zone = zone
    state.marche = opts.voie === 'etroit' && !colOuvert(zone, state.serment) ? voieEffects('directe') : route
    for (let wave = 1; wave <= z.waves; wave++) {
      const isBoss = wave === z.waves
      const enemy = isBoss ? z.boss : z.mobs[(wave - 1) % z.mobs.length]
      const pvMax = Math.round(enemy.hpMax * bio.hpMult * route.hpMult)
      let hp = pvMax
      let dore = false
      if (!isBoss) ({ golden: dore, vein: filon } = drawGolden(eff, filon, mrng))
      const seuils = opts.faille && isBoss && !muet ? TELEGRAPH_THRESHOLDS.map(p => p * hp) : []
      if (isBoss) hp = awakenedHp(hp, eff.awakenPct, portees().length)
      let faille = 0
      let coups = 0
      if (!isBoss) hp = reapedHp(hp, eff.reapPct, surplus)
      surplus = 0
      const pvDepart = hp
      const { sable } = reglesDe(zone, state.serment, state.marche)
      let verre = sable ? verreArme(isBoss ? sable.ticksBoss : sable.ticks, reserve, state.pouvoirs).verre : null
      let gele = false
      // Trois seuils de télégraphe par boss (boss.js). Chacun raté applique son
      // malus jusqu'à la fin du combat.
      // Ne tirer QUE si des contres peuvent échouer : sinon on consommerait le
      // générateur pour rien et deux runs de même graine cesseraient d'être
      // comparables.
      const rates = isBoss && contre < 1
        ? bossDebuffs(TELEGRAPH_IDS_SIM.filter(() => rng() >= contre))
        : NO_DEBUFF
      // Même plafond que le jeu (App.svelte) : sans lui la sonde punirait
      // plus fort que la réalité.
      const armure = Math.min(95, (enemy.armor ?? 0) + rates.armorPts + (isBoss ? route.bossArmorPts : 0))
      let goldFx = 1
      let elanOr = 1
      const waveStartTick = ticks
      while (hp > 0) {
        if (opts.patience && zone > PRESTIGE_MIN_ZONES && ticks - zoneStartTick > opts.patience) {
          perZone.push({ zone, name: z.name, ticks: ticks - zoneStartTick, cumulative: ticks, waves: wave - 1, abandoned: true })
          break run
        }
        state.tick = ticks
        if (buy) buyNow(state, eff, bio, ticks)
        if (trace) recordUnlocks(trace, state, seen, zone, wave, ticks)
        if (actives && !muet) tickActives(act, state.zonesUnlocked, { ...timingOpts, warCryDurationMult: state.relicFx.warCry }, eff.activesUnlocked)
        let a = actives && !muet ? currentActiveEffects(act) : NO_BONUS.act
        if (muet) {
          // Effets permanents, à `passif` de leur intensité.
          a = passiveEffects(passif, eff.activesUnlocked, TICK_MS)
        }
        const surge = elanEffets(state.elan)
        state.elan = elanSuivant(state.elan)
        const tir = tirMult(state.tir)
        state.tir = tirSuivant(state.tir)
        if (opts.tir && state.record >= TIR_ZONE) viser()
        goldFx = a.goldMult * surge.goldMult
        elanOr = surge.goldMult
        const alignes = alignesDe(state, eff, enemy)
        const techniques = techniquesOf(alignes, state.upgrades)
        const geste = techniqueBlow(techniques, { beat: ++battement, strikes: coups, isBoss, armorPct: enemy.armor })
        let elanArbre = geste.mult * haloMult(eff.haloPct, portees()) * bannerMult(eff.bannerPct, state.zonesCleared)
          * rageMult(eff.ragePct, coups++) * blazeMult(eff.blazePct, muet ? 0 : ACTIVES.filter(x => act[x.id].left > 0).length)
        gele = faille > 0 && state.pouvoirs.has('gel')
        if (faille > 0) { elanArbre *= BREACH_DMG_MULT; faille -= 1 }
        if (eff.chargeBonus && ticks - derniereCharge >= chargeTicks(TICK_MS)) {
          elanArbre *= 1 + eff.chargeBonus
          derniereCharge = ticks
        }
        const armeeVide = !TROOP_ORDER.some(id => state.counts[id] > 0)
        const bonus = { alignes, hero: frappeur && !armeeVide ? 0 : BASE_DPS, relicDmg: (relicDamageMult(state.relicFx.effects, enemy.type, isBoss) - 1) * 100, relicCrit: state.relicFx.crit + (frappeur ? bonusCritique(frappeur.points()) : 0), critMultFactor: rates.critMult, sureCrit: geste.crit,
                        act: { ...a, ignoreArmor: a.ignoreArmor || geste.pierce, dmgMult: a.dmgMult * leg.dmgMult * elanArbre } }
        const cible = { ...enemy, armor: armure * (1 - (a.armorCut ?? 0)) }
        const seul = armeeVide && frappeur?.seul
        const pousse = facteur => Math.round(dpsOf(state, eff, cible, { ...bonus, surge: facteur }) * rates.dmgTakenMult)
        const sobre = seul ? 0 : Math.round(dpsOf(state, eff, cible, bonus) * rates.dmgTakenMult)
        const elance = seul || surge.dmgMult === 1 ? sobre : pousse(surge.dmgMult)
        const dmg = seul || tir === 1 ? elance : pousse(surge.dmgMult * tir)
        const clic = frappeur && (seul || !armeeVide) ? Math.round(frappeur.battre(ticks, state.record, {
          clic: dpsOf(state, eff, cible, { ...bonus, hero: frappeDamage(state.frappe), sansTroupes: true }) * rates.dmgTakenMult,
          armee: sobre,
          pas: sobre,
          onde: seul ? 0 : dpsOf(state, eff, { ...cible, armor: 0 }, bonus) * rates.dmgTakenMult,
        }) / geste.mult) : 0
        state.degatsClic += Math.min(clic, Math.max(0, hp - dmg))
        state.degats += Math.min(dmg + clic, hp)
        state.degatsElan += Math.max(0, Math.min(elance, hp) - sobre)
        state.degatsTir += Math.max(0, Math.min(dmg, hp) - elance)
        if (seuils.some(p => hp > p && hp - dmg - clic <= p)) faille = BREACH_TICKS + eff.breachTicks + familles.failleTicks
        surplus = Math.max(0, dmg - Math.max(0, hp))
        hp -= dmg + clic
        if (finished(techniques, hp, pvMax)) hp = 0
        if (verre && hp > 0 && !gele) {
          verre = ecouler(verre)
          if (verre.reste <= 0) {
            verre = retourner(verre)
            hp = reprendre(hp, pvDepart, state.pouvoirs)
            faille = 0
            coups = 0
            state.retournements += 1
          }
        }
        ticks += 1
        if (ticks > maxTicks) throw new Error(`hors budget : zone ${zone} vague ${wave}`)
        if (visiteurs && --attente <= 0) {
          attente = delaiVisite(vrng())
          visiter(z, a)
        }
        if (state.garde && isBoss && hp > 0) jouerLaBanniere(ticks - waveStartTick, hp / Math.max(1, sobre + clic))
      }
      reserve = reserveDuSable(verre, !gele, state.pouvoirs)
      // L'or de la cible est encaissé au tick où elle meurt : la Ferveur ne
      // compte que si elle est active À CE MOMENT, pas en moyenne sur la vague.
      const earned = Math.floor(enemy.gold * eff.goldMult * bio.rewardMult * bio.goldMult
                                * (1 + state.relicFx.gold / 100) * goldFx * leg.goldMult
                                * route.goldMult * rates.goldMult * (opts.orMult ?? 1)
                                * (dore ? eff.goldenMult : 1) * (isBoss ? eff.bossGoldMult : 1))
      state.gold += earned
      state.goldEarned += earned
      if (frappeur && frappePrice(state.frappe) <= Math.min(state.gold, state.goldEarned * PART_OR_FRAPPE) && frappePrice(state.frappe) !== null) {
        state.gold -= frappePrice(state.frappe)
        state.frappe += 1
      }
      state.orElan += earned - earned / elanOr
      state.wavesCleared += 1
      if (limiteDe(state)) state.auCamp = Math.max(state.auCamp, effectif(state.counts) - effectif(alignesDe(state, eff)))
      if (trace) trace.waves.push({ zone, wave, boss: isBoss, ticks: ticks - waveStartTick, counts: { ...state.counts } })
      if (isBoss) {
        state.garde = apresBoss(state.garde, SCEAUX_BANNIERE)
        bossChoisi = null
        state.zonesCleared = Math.max(state.zonesCleared, zone)
        state.zonesUnlocked = Math.max(state.zonesUnlocked, zone + 1)
        state.counts = rallier(state.counts, zone + 1, eff).counts
        state.record = Math.max(state.record, zone)
        exploits += 1
        state.elan = fanfareSurge(state.elan, eff, ticks - waveStartTick, TICK_MS)
        if (tresorDuBoss(zone, state.serment)) state.elan = stretchSurge(elanNeuf(TRESOR_DU_TOUR.elan, TICK_MS), eff.surgePct)
        if (relics) {
          // Même règle que le jeu : le biome fixe le nombre de drops, l'Arbre
          // en ajoute, et un biome à zéro drop le reste.
          const n = bio.relicDrops > 0 ? bio.relicDrops + (eff.relicDrops ?? 0) + vow.relicDrops + route.relicDrops : 0
          const weights = rarityWeights((eff.qualityLevel ?? 0) + (bio.qualityBonus ?? 0) + vow.qualityLevel)
          const sure = tresorDuBoss(zone, state.serment) || (state.marche.reliqueSure && reglesDe(zone, state.serment).ids.length > 0)
          ramasser(state, eff, Array.from({ length: n }, (_, i) => rollRelique(rng, sure && i === 0 ? TRESOR_DU_TOUR.poids : weights, auButin())), ticks)
          if (eff.refreshActives && n > 0) for (const s of Object.values(act)) s.cd = 0
          fusionner(state, ticks)
          sacrifier(state)
          state.pouvoirs = pouvoirsDe(state)
          state.relicFx = relicTotals(state.equipped, eff, leg.relicMult, ticks)
        }
      }
    }
    perZone.push({ zone, name: z.name, ticks: ticks - zoneStartTick, cumulative: ticks, waves: z.waves })
    zoneStartTick = ticks
  }
  const gloire = Math.floor(gloireGain(state.wavesCleared, state.zonesCleared) * eff.gloireMult * leg.gloireMult * route.gloireMult * bio.rewardMult * bio.gloireMult * featMult(eff.featPct, exploits))
  return { ticks, perZone, state, gloire }
}

// Boucle de prestige paramétrable, pour comparer des variantes d'équilibrage.
// gloireOf(state) : la formule de gain à tester (défaut = celle du jeu).
// TARGET_ZONE : jusqu'où le joueur pousse avant de partir en Croisade. Avec les
// zones sans fin, ce n'est plus « la dernière » mais un choix de stratégie.
let TARGET_ZONE = 5
export function simulateCycles({ cycles = 4, target = 5, relics = true, actives = true, seed = 1 } = {}) {
  TARGET_ZONE = target
  let nodes = []
  let ech = {}
  let purse = 0
  // Les reliques équipées survivent à la Croisade (cf. SPEC § Prestige) : c'est
  // le seul état de run qui se transmet, et il change la courbe.
  let carry = null
  const out = []
  for (let cycle = 1; cycle <= cycles; cycle++) {
    const run = runUntilZoneCleared(nodes, TARGET_ZONE, true, ech, 'croisade',
      { relics, actives, seed: seed + cycle, carry })
    carry = transmettre(run)
    out.push({
      cycle,
      ticks: run.ticks,
      gained: run.gloire,
      nodes: [...nodes],
      echoes: { ...ech },
      ratio: out.length ? run.ticks / out[out.length - 1].ticks : null,
    })
    const spend = spendGloire(nodes, purse + run.gloire, ech)
    nodes = spend.owned
    ech = spend.echoes
    purse = spend.remaining
  }
  return out
}

// Dépense la Gloire dans l'Arbre. Politique : le nœud ouvert le moins cher
// d'abord, en privilégiant les branches qui accélèrent le cycle suivant
// (Croisade puis Guerre puis Fortune) à coût égal. C'est l'approximation d'un
// joueur qui optimise sa progression, pas d'un joueur qui thématise.
const BRANCH_PRIORITY = ['croisade', 'guerre', 'fortune', 'reliques']

export function spendGloire(owned, gloire, echoes = {}) {
  let purse = gloire
  let nodes = [...owned]
  let ech = { ...echoes }
  for (;;) {
    // TREE et pas BRANCHES.flatMap(branchNodes) : la racine et la couronne
    // n'appartiennent à aucune branche, et sans la racine rien ne se débloque.
    const candidates = TREE
      .filter(n => isUnlockable(n.id, nodes) && n.cost <= purse)
      .sort((a, b) =>
        a.cost - b.cost ||
        BRANCH_PRIORITY.indexOf(a.branch) - BRANCH_PRIORITY.indexOf(b.branch))
    if (candidates.length) {
      const res = buyNode(candidates[0].id, nodes, purse)
      purse = res.gloire
      nodes = res.owned
      continue
    }
    // Plus rien à débloquer : on verse dans les Échos des branches complètes,
    // en commençant par la moins chère (donc la moins avancée).
    const echoable = BRANCH_PRIORITY
      .filter(id => isBranchComplete(id, nodes) && echoCost(ech[id] ?? 0) <= purse)
      .sort((a, b) => echoCost(ech[a] ?? 0) - echoCost(ech[b] ?? 0))
    if (!echoable.length) return { owned: nodes, remaining: purse, echoes: ech }
    const res = buyEcho(echoable[0], nodes, ech, purse)
    purse = res.gloire
    ech = res.echoes
  }
}

// Dépense bornée à UNE branche (plus la racine, sans laquelle rien n'ouvre).
// Sert à comparer ce que vaut chaque branche, ce que la politique globale
// de spendGloire() ne peut pas montrer puisqu'elle panache.
export function spendInBranch(owned, gloire, branchId) {
  let purse = gloire
  let nodes = [...owned]
  for (;;) {
    const c = TREE
      .filter(n => isUnlockable(n.id, nodes) && n.cost <= purse && (n.branch === branchId || n.branch === null))
      .sort((a, b) => a.cost - b.cost)
    if (!c.length) return { owned: nodes, remaining: purse }
    const r = buyNode(c[0].id, nodes, purse)
    purse = r.gloire
    nodes = r.owned
  }
}

// Compare les 4 branches à budget de Gloire égal, moyenné sur N graines.
function compareBranches(gloire, seeds, target, opts) {
  const avg = nodes => {
    const ts = Array.from({ length: seeds }, (_, i) =>
      runUntilZoneCleared(nodes, target, true, {}, 'croisade', { ...opts, seed: 1 + i * 977 }))
    return {
      ticks: Math.round(ts.reduce((s, r) => s + r.ticks, 0) / seeds),
      gloire: Math.round(ts.reduce((s, r) => s + r.gloire, 0) / seeds),
    }
  }
  const base = avg([])
  console.log(`\n=== Valeur comparée des branches — ${gloire} Gloire, ${seeds} graines, sortie zone ${target} ===`)
  console.log('| Branche | Nœuds | Cycle suivant | vs baseline | Gloire rendue |')
  console.log('|---|---|---|---|---|')
  console.log(`| _aucune_ | 0 | ${fmtDuration(base.ticks)} | ×1.00 | +${base.gloire} |`)
  const rows = []
  for (const b of BRANCHES) {
    const spend = spendInBranch([], gloire, b.id)
    const r = avg(spend.owned)
    rows.push({ b, r, n: spend.owned.length, left: spend.remaining })
    console.log(`| ${b.sprite} ${b.name} | ${spend.owned.length} | ${fmtDuration(r.ticks)} | ×${(r.ticks / base.ticks).toFixed(2)} | +${r.gloire} |`)
  }
  // Une branche vaut par ce qu'elle fait gagner de temps ET de Gloire : juger
  // la branche Croisade au seul chronomètre du run passerait à côté de son objet.
  console.log('\nRendement combiné (Gloire par minute de cycle, base 100) :')
  const eff0 = base.gloire / base.ticks
  for (const { b, r } of rows) {
    const e = (r.gloire / r.ticks) / eff0 * 100
    console.log(`  ${b.sprite} ${b.name.padEnd(10)} ${e.toFixed(0).padStart(4)}`)
  }
}

// Même exercice sur PLUSIEURS cycles, la Gloire restant enfermée dans la branche.
// Une branche dont le bénéfice arrive tard est structurellement sous-notée par une
// mesure à un cycle : c'est exactement l'hypothèse à tester, pas à supposer.
function branchCurve(branchId, cycles, seeds, target, opts) {
  const perCycle = Array.from({ length: cycles }, () => [])
  for (let s = 0; s < seeds; s++) {
    let nodes = []
    let purse = 0
    let carry = null
    for (let c = 0; c < cycles; c++) {
      const run = runUntilZoneCleared(nodes, target, true, {}, 'croisade',
        { ...opts, seed: 1 + s * 977 + c, carry })
      carry = transmettre(run)
      perCycle[c].push(run.ticks)
      purse += run.gloire
      if (branchId) {
        const sp = spendInBranch(nodes, purse, branchId)
        nodes = sp.owned
        purse = sp.remaining
      }
    }
  }
  return perCycle.map(xs => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length))
}

function compareBranchCurves(cycles, seeds, target, opts) {
  console.log(`\n=== Courbe sur ${cycles} cycles, Gloire enfermée dans une seule branche (${seeds} graines) ===`)
  const base = branchCurve(null, cycles, seeds, target, opts)
  const head = Array.from({ length: cycles }, (_, i) => `C${i + 1}`).join(' | ')
  console.log(`| Branche | ${head} | cumul |`)
  console.log(`|---${'|---'.repeat(cycles)}|---|`)
  const row = (label, xs) => {
    const tot = xs.reduce((a, b) => a + b, 0)
    console.log(`| ${label} | ${xs.map(fmtDuration).join(' | ')} | ${fmtDuration(tot)} |`)
    return tot
  }
  const baseTot = row('_aucune_', base)
  for (const b of BRANCHES) {
    const xs = branchCurve(b.id, cycles, seeds, target, opts)
    const tot = row(`${b.sprite} ${b.name}`, xs)
    console.log(`|   ↳ vs baseline |${xs.map((x, i) => ` ×${(x / base[i]).toFixed(2)} |`).join('')} **×${(tot / baseTot).toFixed(2)}** |`)
  }
}

// Calibrage de la Légende : est-ce que la progression CONTINUE d'un cycle de
// Légende au suivant, ou est-ce qu'on rebute simplement plus loin ?
function maxDepthWithin(minutes, pantheon, nodes, echoes, seed) {
  const budget = Math.floor(minutes * 60 * 1000 / TICK_MS)
  let best = 0
  for (let z = LEGENDE_MIN_ZONE - 5; z <= 60; z++) {
    try {
      const r = runUntilZoneCleared(nodes, z, true, echoes, 'croisade', { seed, pantheon, maxTicks: budget })
      if (r.ticks > budget) break
      best = z
    } catch (_) { break }
  }
  return best
}

function calibrateLegende(cycles, seeds, opts) {
  const BUDGET_MIN = 30           // ce qu'un joueur accepte de passer sur un run
  const all = TREE.map(n => n.id)
  const ech = { guerre: 8, fortune: 8, reliques: 8, croisade: 8 }
  console.log(`\n=== Cycles de Légende — arbre complet, budget ${BUDGET_MIN} min par run ===`)
  console.log('| Cycle | points cumulés | ×dégâts | profondeur atteinte | gagné |')
  console.log('|---|---|---|---|---|')
  let pts = 0
  let levels = {}
  let prev = 0
  for (let c = 1; c <= cycles; c++) {
    const depths = Array.from({ length: seeds }, (_, i) => maxDepthWithin(BUDGET_MIN, levels, all, ech, 1 + i * 977))
    const depth = Math.round(depths.reduce((a, b) => a + b, 0) / seeds)
    const gained = legendeGain(depth)
    const fx = pantheonEffects(levels)
    console.log(`| ${c} | ${pts} | ×${fx.dmgMult.toExponential(1)} | **zone ${depth}** | +${gained} |`)
    if (depth <= prev && c > 1) {
      console.log(`\n  ⚠️  la progression s'arrête : zone ${depth} au cycle ${c} contre ${prev} au précédent`)
      break
    }
    prev = depth
    pts += gained
    // Spécialisation : tout sur une voie, ce que le système demande.
    levels = { ...levels, fureur: (levels.fureur ?? 0) + gained }
  }
}

// L'or est-il encore le goulot ? La question ne se répond pas en lisant une
// formule : elle se répond en ajoutant de l'or et en regardant si ça accélère.
// Si doubler l'or ne fait rien gagner, c'est que le mur est ailleurs.
function goldPressure(seeds, target, opts) {
  console.log(`\n=== Pression de l'or — sortie zone ${target} ===`)
  console.log("Si multiplier l'or n'accélère plus, c'est qu'il a cessé d'être le goulot.")
  console.log('\n| ×or | durée | gain vs ×1 | élasticité |')
  console.log('|---|---|---|---|')
  let base = null
  for (const m of [1, 1.8, 4, 8, 32]) {
    const t = Array.from({ length: seeds }, (_, i) =>
      runUntilZoneCleared([], target, true, {}, 'croisade', { ...opts, orMult: m, seed: 1 + i * 977 }).ticks)
    const ticks = t.reduce((a, b) => a + b, 0) / t.length
    base ??= ticks
    // Élasticité : combien de % de temps gagné pour 1% d'or en plus. Proche de
    // 0 = l'or ne fait plus rien.
    const elast = m === 1 ? '—' : ((1 - ticks / base) / (m - 1)).toFixed(3)
    console.log(`| ×${m} | ${fmtDuration(ticks)} | ${m === 1 ? '—' : ((1 - ticks / base) * 100).toFixed(1) + '%'} | ${elast} |`)
  }
}

// Chaque voie tenue sur tout le run : l'effet PUR, sans qu'un tirage le dilue.
function compareVoies(seeds, target, opts) {
  console.log(`\n=== Les voies de la Route, mesurées — sortie zone ${target} ===`)
  console.log('| Voie | durée | vs directe | or gagné | vs directe |')
  console.log('|---|---|---|---|---|')
  let ref = null, refOr = null
  for (const id of Object.keys(VOIES)) {
    if (id === 'etroit' && !reglesDe(target).ids.length) {
      console.log(`| ${VOIES[id].nom} | aucune règle jusqu'à la zone ${target} : non mesurée (--zone=20) | | | |`)
      continue
    }
    const runs = Array.from({ length: seeds }, (_, i) =>
      runUntilZoneCleared([], target, true, {}, 'croisade', { ...opts, voie: id, seed: 1 + i * 977 }))
    const ticks = runs.reduce((a, r) => a + r.ticks, 0) / runs.length
    const or = runs.reduce((a, r) => a + r.state.goldEarned, 0) / runs.length
    ref ??= ticks; refOr ??= or
    const dt = id === 'directe' ? '—' : `${ticks < ref ? '' : '+'}${((ticks / ref - 1) * 100).toFixed(0)}%`
    const dor = id === 'directe' ? '—' : `${or > refOr ? '+' : ''}${((or / refOr - 1) * 100).toFixed(0)}%`
    console.log(`| ${VOIES[id].nom} | ${fmtDuration(ticks)} | ${dt} | ${Math.round(or)} | ${dor} |`)
  }
}

// Contrer coûte de l'attention. Combien ça vaut, mesuré ?
function compareContres(seeds, target, opts) {
  console.log(`\n=== Ce que coûte un télégraphe raté — sortie zone ${target} ===`)
  console.log('| contres réussis | durée | vs parfait | or gagné |')
  console.log('|---|---|---|---|')
  let ref = null
  for (const c of [1, 0.75, 0.5, 0]) {
    const runs = Array.from({ length: seeds }, (_, i) =>
      runUntilZoneCleared([], target, true, {}, 'croisade', { ...opts, contre: c, seed: 1 + i * 977 }))
    const ticks = runs.reduce((a, r) => a + r.ticks, 0) / runs.length
    const or = runs.reduce((a, r) => a + r.state.goldEarned, 0) / runs.length
    ref ??= ticks
    console.log(`| ${(c * 100).toFixed(0)}% | ${fmtDuration(ticks)} | ${c === 1 ? '—' : '+' + ((ticks / ref - 1) * 100).toFixed(0) + '%'} | ${Math.round(or)} |`)
  }
}

// --- Banc des invariants analytiques --------------------------------------
//
// Le projet a pris l'habitude de borner par le raisonnement puis de figer la
// borne dans un test unitaire. Trois fois de suite (MIN_VISIBLE_GAIN, la
// non-dominance des voies, le plancher de boss), la mesure de run a démoli ce
// que l'analyse validait. Ce banc existe pour que les bornes qui comptent
// soient des DURÉES DE RUN, pas des pourcentages par slot dont personne ne
// peut rien déduire.

const relique = (defId, rarity, level) => ({ uid: 1, defId, rarity, level })

export function stuffDeReference(rarity = 'legendaire', level = 5, nature = null) {
  const eq = RELIQUE_SLOTS.reduce((a, s) => ({ ...a, [s]: null }), {})
  const base = {}
  for (const [id, d] of Object.entries(RELIQUES)) {
    if (d.effect.contre || d.effect.type === 'warcry' || (nature && d.effect.type !== nature)) continue
    if (d.effect.base > (base[d.slot] ?? 0)) {
      base[d.slot] = d.effect.base
      eq[d.slot] = relique(id, rarity, level)
    }
  }
  return eq
}

export function meilleurStuff(nature = 'tout', rarity = 'legendaire', level = 5, { patine = null, target = 5, seeds = 4 } = {}) {
  let equipped = stuffDeReference(rarity, level, nature === 'tout' ? null : nature)
  let vitesse = vitesseRelative({ equipped, patine, target, seeds })
  for (let progres = true; progres;) {
    progres = false
    for (const [id, d] of Object.entries(RELIQUES)) {
      if ((nature !== 'tout' && d.effect.type !== nature) || equipped[d.slot]?.defId === id) continue
      const essai = { ...equipped, [d.slot]: relique(id, rarity, level) }
      const v = vitesseRelative({ equipped: essai, patine, target, seeds })
      if (v > vitesse) {
        equipped = essai
        vitesse = v
        progres = true
      }
    }
  }
  return equipped
}

// Vitesse de run relative à un joueur nu. C'est LA quantité qui compte : un
// pourcentage par slot ne dit rien, un ×5 sur la durée dit tout.
const NUS = {}
export function dureesDeRun({ equipped = null, patine = null, achievements = null,
                              target = 5, seeds = 4, premiere = 0 } = {}) {
  return Array.from({ length: seeds }, (_, i) => runUntilZoneCleared([], target, true, {}, 'croisade', {
    seed: 1 + (premiere + i) * 977,
    relics: false,
    patine,
    achievements: achievements ?? undefined,
    carry: equipped ? { equipped, nextUid: 9 } : undefined,
  }).ticks)
}

export function vitesseRelative({ target = 5, seeds = 4, ...joueur } = {}) {
  const nu = NUS[`${target}:${seeds}`] ??= mean(dureesDeRun({ target, seeds }))
  return nu / mean(dureesDeRun({ ...joueur, target, seeds }))
}

export function paliersAtteints({ cycles = 10, seeds = 8, croisades = campagne({ cycles, seeds }) } = {}) {
  const paliers = new Map()
  for (const parties of croisades) {
    const profondeur = mean(parties.map(p => p.run.state.record))
    const plafond = maxForgeLevel(profondeur)
    const forge = mean(parties.flatMap(p => RELIQUE_SLOTS.map(s => p.run.state.equipped[s]?.level ?? 0)))
    paliers.set(plafond, { profondeur, plafond, niveau: Math.min(plafond, Math.ceil(forge)) })
  }
  return [...paliers.values()]
}

export const SORTIE_PROFONDE = 12

function mesurerVisiteurs(visiteurs, seeds) {
  const [premier] = campagne({ cycles: 1, seeds, target: 6, patienceSec: 3600, visiteurs })
  const croisades = campagne({ cycles: 6, seeds, visiteurs })
  const runs = croisades.flat().map(p => p.run.state)
  const part = (cle, sur) => 100 * mean(runs.map(r => r[cle] / r[sur]))
  const secondes = zone => mean(premier.map(p => p.run.perZone[zone - 1].cumulative)) * TICK_MS / 1000
  const parVague = zone => mean(premier.map(p => p.run.perZone[zone - 1].ticks / p.run.perZone[zone - 1].waves))
  return {
    zones: [2, 3, 5, 6].map(z => Math.round(secondes(z))),
    pas: [2, 3, 4, 5, 6].map(z => (parVague(z) / parVague(z - 1)).toFixed(2)),
    croisades: croisades.map(parties => `${Math.round(mean(parties.map(p => p.run.ticks)) * TICK_MS / 1000)} s z${mean(parties.map(p => p.run.state.zonesCleared)).toFixed(1)}`),
    degatsElan: part('degatsElan', 'degats'),
    degatsElanMax: 100 * Math.max(...runs.map(r => r.degatsElan / r.degats)),
    orElan: part('orElan', 'goldEarned'),
    orElanMax: 100 * Math.max(...runs.map(r => r.orElan / r.goldEarned)),
    orVisiteur: part('orVisiteur', 'goldEarned'),
  }
}

export function partVisiteurs(seeds = 8, visiteurs = 'tous') {
  return mesurerVisiteurs(visiteurs, seeds)
}

function bancVisiteurs(seeds) {
  console.log('\nVisiteurs, tous attrapés (plafond). Premier run : cumul en sortie de zone ;')
  console.log('Croisades : durée et front, patience 300 s.\n')
  console.log('| visiteurs | zones 2 / 3 / 5 / 6 | pas de zone 2→6 | Croisades 1 à 6 | dégâts élan | or élan | or oie+colombes |')
  console.log('|---|---|---|---|---|---|---|')
  for (const [nom, v] of [['aucun', null], ['anciens', 'anciens'], ['avec élans', 'tous']]) {
    const m = mesurerVisiteurs(v, seeds)
    console.log(`| ${nom} | ${m.zones.join(' / ')} s | ${m.pas.join(' · ')} | ${m.croisades.join(' · ')} | ${m.degatsElan.toFixed(1)} % (max ${m.degatsElanMax.toFixed(0)}) | ${m.orElan.toFixed(1)} % (max ${m.orElanMax.toFixed(0)}) | ${m.orVisiteur.toFixed(1)} % |`)
  }
}

function banc(target, seeds) {
  console.log(`\n=== Banc des invariants — sortie zone ${target}, ${seeds} graines ===`)
  console.log('Ce que les bornes analytiques valent en DURÉE DE RUN.\n')
  console.log('| ce qu on mesure | ×vitesse |')
  console.log('|---|---|')
  const l = (nom, o) => console.log(`| ${nom} | **×${vitesseRelative({ ...o, target, seeds }).toFixed(2)}** |`)
  l('reliques communes niv.0, dégâts', { equipped: meilleurStuff('dmg', 'commun', 0, { target, seeds }) })
  l('reliques légendaires niv.5, dégâts', { equipped: meilleurStuff('dmg', 'legendaire', 5, { target, seeds }) })
  for (const level of [5, 10, 15]) {
    l(`référence niv.${level}`, { equipped: stuffDeReference('legendaire', level) })
    l(`référence niv.${level} + Patine au plafond`, { equipped: stuffDeReference('legendaire', level), patine: 1.5 })
    l(`meilleur mesuré niv.${level} + Patine au plafond`,
      { equipped: meilleurStuff('tout', 'legendaire', level, { patine: 1.5, target, seeds }), patine: 1.5 })
  }
  l(`catalogue de succès complet (${ACHIEVEMENTS.length})`, { achievements: 'all' })
  console.log(`\nNiveaux réellement forgés en dix Croisades, Patine au plafond, sortie zone ${SORTIE_PROFONDE} :\n`)
  console.log('| profondeur | plafond | niveau atteint | référence | meilleur mesuré |')
  console.log('|---|---|---|---|---|')
  const options = { patine: 1.5, target: SORTIE_PROFONDE }
  for (const { profondeur, plafond, niveau } of paliersAtteints()) {
    const reference = vitesseRelative({ equipped: stuffDeReference('legendaire', niveau), ...options })
    const meilleur = vitesseRelative({ equipped: meilleurStuff('tout', 'legendaire', niveau, options), ...options })
    console.log(`| ${profondeur.toFixed(1)} | +${plafond} | +${niveau} | **×${reference.toFixed(2)}** | **×${meilleur.toFixed(2)}** |`)
  }
  console.log('\n⚠ La Patine ne se mesure PAS dans un run : +1,25 %/heure contre des runs de')
  console.log('  quelques minutes. Elle n existe qu entre les sessions — d où le forçage.')
  bancVisiteurs(seeds)
}

const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length

export const POLITIQUES_LIENS = [['sans', false], ['au meilleur rendement', true], ['dès que payable', 'empresse']]

function compareCompagnonnages(seeds) {
  const colonnes = [1, 2, 3, 4, 5, 6, 7]
  console.log(`\n=== Les Compagnonnages, ${seeds} graines ===`)
  console.log(`| politique | premier run | ${colonnes.slice(1).map(c => `Cr. ${c}`).join(' | ')} |`)
  console.log(`|---${'|---'.repeat(colonnes.length)}|`)
  const campagnes = POLITIQUES_LIENS.map(([nom, compagnonnages]) => {
    const premier = campagne({ cycles: 1, seeds, target: 5, patienceSec: 3600, compagnonnages })[0]
    const suite = campagne({ cycles: colonnes.length, seeds, compagnonnages })
    console.log(`| ${nom} | ${fmtDuration(mean(premier.map(p => p.run.ticks)))} | ${suite.slice(1)
      .map(ps => `${fmtDuration(mean(ps.map(p => p.run.ticks)))} (z${mean(ps.map(p => p.run.state.zonesCleared)).toFixed(1)})`).join(' | ')} |`)
    return { nom, premier, suite }
  })
  console.log('\nTicks par vague, premier run :')
  for (const { nom, premier } of campagnes) {
    console.log(`  ${nom.padEnd(22)} ${[1, 2, 3, 4, 5].map(z => `z${z} ${mean(premier.map(p => p.run.perZone[z - 1].ticks / p.run.perZone[z - 1].waves)).toFixed(1)}`).join('  ')}`)
  }
  console.log('\nAchats au meilleur rendement, première graine (zone ouverte à l achat) :')
  const { premier, suite } = campagnes[1]
  ;[premier[0], ...suite.slice(1).map(ps => ps[0])].forEach((p, i) => {
    console.log(`  run ${i + 1} : ${p.run.state.liensAchetes.map(a => `${a.id} z${a.zone}`).join(', ') || 'aucun'}`)
  })
}

export const TIREURS = [['ne joue jamais', null], ['score moyen (1 000)', 1000], ['score plein (2 000)', 2000]]

function bancTir(seeds) {
  const secondes = parties => Math.round(mean(parties.map(p => p.run.ticks)) * TICK_MS / 1000)
  const front = parties => mean(parties.map(p => p.run.state.zonesCleared)).toFixed(1)
  console.log(`\n=== Le Pas de tir, joué à chaque recharge, ${seeds} graines ===`)
  console.log('| joueur | premier run, zone 5 | zone 6 | pas de zone 2 à 6 | Croisade 3 | Croisade 6 | manches (premier run) | dégâts dus au tir |')
  console.log('|---|---|---|---|---|---|---|---|')
  for (const [nom, tir] of TIREURS) {
    const [premier] = campagne({ cycles: 1, seeds, target: 6, patienceSec: 3600, tir })
    const suite = campagne({ cycles: 6, seeds, tir })
    const sortie = zone => Math.round(mean(premier.map(p => p.run.perZone[zone - 1].cumulative)) * TICK_MS / 1000)
    const parVague = zone => mean(premier.map(p => p.run.perZone[zone - 1].ticks / p.run.perZone[zone - 1].waves))
    const pas = [2, 3, 4, 5, 6].map(z => (parVague(z) / parVague(z - 1)).toFixed(2)).join(' · ')
    const etats = suite.flat().map(p => p.run.state)
    console.log(`| ${nom} | ${sortie(5)} s | ${sortie(6)} s | ${pas} | ${secondes(suite[2])} s (z${front(suite[2])}) | ${secondes(suite[5])} s (z${front(suite[5])}) | ` +
      `${mean(premier.map(p => p.run.state.manches)).toFixed(1)} | ${(100 * mean(etats.map(e => e.degatsTir / e.degats))).toFixed(1)} % |`)
  }
}

export function campagne({ cycles = 5, seeds = 4, target = 60, patienceSec = 300, avantGarde = false, premiere = 0, pouvoirsDes = 0, famillesDes = 0, ...opts } = {}) {
  const patience = patienceSec * 1000 / TICK_MS
  const croisades = Array.from({ length: cycles }, () => [])
  for (let s = premiere; s < premiere + seeds; s++) {
    let nodes = [], echoes = {}, purse = 0, carry = null, record = 0
    for (let c = 0; c < cycles; c++) {
      const trace = { events: [], waves: [] }
      const impose = pouvoirsDes ? { mythique: c + 1 >= pouvoirsDes ? 'imposes' : 'sans' } : {}
      const tardive = famillesDes && c + 1 < famillesDes ? { famille: 'sans' } : {}
      const run = runUntilZoneCleared(nodes, target, true, echoes, 'croisade',
        { ...opts, ...impose, ...tardive, patience, trace, carry, depart: avantGarde ? zoneDeDepart(record) : 1, seed: 2 + s * 1000 + c })
      record = Math.max(record, run.state.zonesCleared)
      carry = transmettre(run)
      const spend = spendGloire(nodes, purse + run.gloire, echoes)
      croisades[c].push({ run, trace, noeuds: nodes.length, manquants: noeudsManquants(nodes), achats: spend.owned.slice(nodes.length) })
      nodes = spend.owned
      echoes = spend.echoes
      purse = spend.remaining
    }
  }
  return croisades
}

export const MOMENTS_DU_RYTHME = [1, 3, 10]

export function mesurerRythme({ seeds = 4, premiere = 0, moments = MOMENTS_DU_RYTHME, joueurs = Object.keys(JOUEURS), famille, famillePieces } = {}) {
  const mesures = moments.map(cycle => ({ cycle, zones: [], joueurs: Object.fromEntries(joueurs.map(id => [id, []])) }))
  for (let s = premiere; s < premiere + seeds; s++) {
    let nodes = [], echoes = {}, purse = 0, carry = null
    for (let cycle = 1; cycle <= Math.max(...moments); cycle++) {
      const partir = (joueur, target, patience) => runUntilZoneCleared(nodes, target, true, echoes, 'croisade',
        { joueur, patience, famille, famillePieces, carry: carry && { ...carry, frappe: FRAPPE_MAX }, seed: 2 + s * 1000 + cycle })
      const temoin = partir('absent', 60, 300000 / TICK_MS)
      const mesure = mesures.find(m => m.cycle === cycle)
      if (mesure) {
        const zone = temoin.state.zonesCleared
        mesure.zones.push(zone)
        for (const id of joueurs) {
          const { ticks, state } = partir(id, zone)
          mesure.joueurs[id].push({ secondes: ticks * TICK_MS / 1000, partClic: state.degatsClic / state.degats })
        }
      }
      carry = transmettre(temoin)
      const spend = spendGloire(nodes, purse + temoin.gloire, echoes)
      nodes = spend.owned
      echoes = spend.echoes
      purse = spend.remaining
    }
  }
  return mesures
}

function tableRythme(seeds) {
  console.log(`\n=== La Frappe et le rythme, ${seeds} graines, même départ, même zone à vaincre ===`)
  console.log('| moment | zone | joueur | durée | gain | part du clic dans les dégâts |')
  console.log('|---|---|---|---|---|---|')
  for (const { cycle, zones, joueurs } of mesurerRythme({ seeds })) {
    const temoin = mean(joueurs.absent.map(r => r.secondes))
    for (const [id, runs] of Object.entries(joueurs)) {
      const duree = mean(runs.map(r => r.secondes))
      console.log(`| Croisade ${cycle} | ${mean(zones).toFixed(1)} | ${JOUEURS[id].nom} | ${duree.toFixed(0)} s | ` +
        `${(100 * (1 - duree / temoin)).toFixed(1)} % | ${(100 * mean(runs.map(r => r.partClic))).toFixed(2)} % |`)
    }
  }
}

function bagagesDe(croisades, { depuis, seeds, cycles }) {
  const veille = s => {
    if (depuis === 'dernier') return cycles - 1
    const fini = croisades.findIndex(parties => parties[s].manquants === 0)
    return (fini < 0 ? cycles : fini) - 1
  }
  return Array.from({ length: seeds }, (_, s) => transmettre(croisades[veille(s)][s].run))
}

const TIR_BANNIERE = 2000

export function mesurerBanniere({ seeds = 4, cycles = 10, patienceSec = 1200, depuis = 'arbre', premiere = 0,
                                   croisades = campagne({ cycles, seeds, premiere }) } = {}) {
  const noeuds = TREE.map(n => n.id)
  const bagages = bagagesDe(croisades, { depuis, seeds, cycles })
  const jouer = opts => bagages.map((carry, s) => {
    const { perZone, state } = runUntilZoneCleared(noeuds, 60, true, {}, 'croisade', {
      ...opts, carry, tir: TIR_BANNIERE, faille: true, seed: 3 + (premiere + s) * 977, patience: patienceSec * 1000 / TICK_MS,
    })
    return {
      minutes: perZone.filter(p => !p.abandoned).map(p => p.cumulative * TICK_MS / 60000),
      perches: state.perches,
      relaches: state.relaches,
    }
  })
  const series = { sans: {}, visiteurs: { visiteurs: 'tous' } }
  for (const banniere of STRATEGIES_BANNIERE) series[banniere] = { visiteurs: 'tous', banniere }
  return Object.fromEntries(Object.entries(series).map(([nom, opts]) => [nom, jouer(opts)]))
}

export function dureesAZoneCommune(mesure) {
  const zone = Math.min(...mesure.sans.map(partie => partie.minutes.length))
  const durees = Object.fromEntries(Object.entries(mesure)
    .map(([nom, parties]) => [nom, mean(parties.map(partie => partie.minutes[zone - 1] ?? Infinity))]))
  return { zone, durees }
}

function tableBanniere(seeds) {
  const cycles = 6
  const croisades = campagne({ cycles: 10, seeds })
  const visites = campagne({ cycles, seeds, visiteurs: 'tous' })
  const gardees = STRATEGIES_BANNIERE.map(banniere => campagne({ cycles, seeds, visiteurs: 'tous', banniere }))
  const duree = parties => mean(parties.map(p => p.run.ticks))
  const front = parties => mean(parties.map(p => p.run.state.zonesCleared))
  console.log(`\n=== La bannière, Arbre vide au départ, ${seeds} graines (rapport à une carrière sans visiteur) ===`)
  console.log('| Croisade | sans visiteur | visiteurs | premier boss | pour le mur | front : sans, visiteurs, premier, mur |')
  console.log('|---|---|---|---|---|---|')
  for (let c = 0; c < cycles; c++) {
    const sans = duree(croisades[c])
    const colonnes = [visites, ...gardees].map(serie => `×${(duree(serie[c]) / sans).toFixed(3)}`)
    const fronts = [croisades, visites, ...gardees].map(serie => front(serie[c]).toFixed(1))
    console.log(`| ${c + 1} | ${fmtDuration(sans)} | ${colonnes.join(' | ')} | ${fronts.join(', ')} |`)
  }
  for (const depuis of ['arbre', 'dernier']) {
    const mesure = mesurerBanniere({ depuis, seeds, croisades })
    const { zone, durees } = dureesAZoneCommune(mesure)
    console.log(`\n=== Arbre complet, butin « ${depuis} », ${seeds} graines, minutes jusqu'à la zone ${zone} ===`)
    console.log('| série | minutes | rapport | contre les visiteurs seuls | perchés | relâchés |')
    console.log('|---|---|---|---|---|---|')
    const compte = (parties, cle) => ['aigle', 'coq', 'corbeau']
      .map(id => `${id} ${mean(parties.map(p => p[cle][id] ?? 0)).toFixed(2)}`).join(', ')
    for (const [nom, minutes] of Object.entries(durees)) {
      console.log(`| ${nom} | ${minutes.toFixed(2)} | ×${(minutes / durees.sans).toFixed(3)} | ×${(minutes / durees.visiteurs).toFixed(3)} | ` +
        `${compte(mesure[nom], 'perches')} | ${compte(mesure[nom], 'relaches')} |`)
    }
  }
}

export function mesurerSerments({ seeds = 4, cycles = 10, patienceSec = 1200, depuis = 'arbre', premiere = 0,
                                   croisades = campagne({ cycles, seeds, premiere }) } = {}) {
  const noeuds = TREE.map(n => n.id)
  const bagages = bagagesDe(croisades, { depuis, seeds, cycles })
  const profondeur = Math.max(...SERMENT_IDS.map(id => SERMENTS[id].cibles.at(-1)))
  const jouer = serment => bagages.map((carry, s) => {
    const trace = { events: [], waves: [] }
    const run = runUntilZoneCleared(noeuds, profondeur, true, {}, 'croisade',
      { serment, carry, trace, seed: 3 + (premiere + s) * 977, patience: patienceSec * 1000 / TICK_MS })
    return { run, trace }
  })
  const minutes = (parties, zone) => parties.map(({ run }) => {
    const z = run.perZone.find(p => p.zone === zone && !p.abandoned)
    return z ? z.cumulative * TICK_MS / 60000 : Infinity
  })
  const libre = jouer(null)
  return SERMENT_IDS.map(id => {
    const parties = jouer(id)
    return {
      id,
      troupes: parties.map(({ run }) => TROOP_ORDER.filter(t => run.state.counts[t] > 0).length),
      cibles: SERMENTS[id].cibles.map(zone => ({ zone, minutes: minutes(parties, zone), libre: minutes(libre, zone) })),
    }
  })
}

function tableSerments(seeds) {
  const etendue = xs => `${Math.min(...xs).toFixed(1)} à ${Math.max(...xs).toFixed(1)}`
  for (const [depuis, titre] of [['arbre', 'Arbre tout juste fini'], ['dernier', 'butin de la dixième Croisade']]) {
    console.log(`\n=== Serments, ${titre}, ${seeds} graines, sans Échos (minutes jusqu'à la zone vaincue) ===`)
    console.log('| Serment | niveau | zone | sous Serment | moyenne | sans Serment | rapport |')
    console.log('|---|---|---|---|---|---|---|')
    for (const { id, cibles } of mesurerSerments({ seeds, depuis })) {
      cibles.forEach(({ zone, minutes, libre }, i) => console.log(`| ${SERMENTS[id].name} | ${i + 1} | ${zone} | ` +
        `${etendue(minutes)} | ${mean(minutes).toFixed(1)} | ${mean(libre).toFixed(1)} | ×${(mean(minutes) / mean(libre)).toFixed(1)} |`))
    }
  }
}

function courbe(opts) {
  const croisades = campagne(opts)
  let record = 0
  console.log('\nDurée par zone (ticks par vague), puis déblocages de la première graine.')
  croisades.forEach((parties, c) => {
    const ref = parties[0]
    const fronts = parties.map(p => p.run.state.zonesCleared)
    console.log(`\n=== Croisade ${c + 1} : ${fmtDuration(mean(parties.map(p => p.run.ticks)))}, ` +
      `front zone ${mean(fronts).toFixed(1)}, +${Math.round(mean(parties.map(p => p.run.gloire)))} Gloire, ` +
      `arbre ${Math.round(mean(parties.map(p => p.noeuds)))}/${TREE.length}, ` +
      `forge ${(100 * mean(parties.map(p => p.run.state.spentOnForge / p.run.state.goldEarned))).toFixed(0)} % de l'or, ` +
      `niveaux ${mean(parties.map(p => mean(RELIQUE_SLOTS.map(s => p.run.state.equipped[s]?.level ?? 0)))).toFixed(1)} ===`)
    const departs = parties.map(p => p.run.perZone[0].zone)
    for (let zone = Math.max(...departs); zone <= Math.min(...fronts); zone++) {
      const zones = parties.map(p => p.run.perZone.find(z => z.zone === zone))
      const marques = ref.trace.events.filter(e => e.zone === zone)
        .map(e => `${{ tier: TROOPS[e.id].name, palier: `${e.seuil} ${TROOPS[e.id].name}s`, rang: `★${roleName(e.id, e.rang)}` }[e.kind]} (v${e.wave})`)
      const biomes = zone > record ? unlockedBiomes(zone).filter(b => b.unlockAtZone === zone).map(b => b.name) : []
      console.log(`  z${String(zone).padEnd(3)} ${fmtDuration(mean(zones.map(z => z.ticks))).padStart(12)} ` +
        `(${mean(zones.map(z => z.ticks / z.waves)).toFixed(1).padStart(5)})  ${[...marques, ...biomes].join(', ')}`)
    }
    record = Math.max(record, ref.run.state.zonesCleared)
    if (ref.achats.length) console.log(`  achats : ${ref.achats.join(', ')}`)
  })
}

function piecesReunies({ equipped, inventory }) {
  return FAMILLE_IDS.map(id => ({
    id,
    pieces: piecesDe(id, equipped, RELIQUE_SLOTS, inventory).filter(p => p.etat !== 'manque').length,
  }))
}

export function mesurerFamilles({ cycles = 10, seeds = 8, croisades = campagne({ cycles, seeds }) } = {}) {
  return croisades.map(parties => {
    const joueurs = parties.map(({ run }) => ({
      courant: famillesPortees(run.state.equipped),
      chercheur: piecesReunies(run.state),
    }))
    const part = test => mean(joueurs.map(j => test(j) ? 1 : 0))
    const parPalier = mesure => Object.fromEntries(PALIERS.map(palier => [palier, mesure(palier)]))
    return {
      courant: parPalier(palier => part(j => j.courant.some(f => f.pieces >= palier))),
      chercheur: parPalier(palier => part(j => j.chercheur.some(f => f.pieces >= palier))),
      familles: parPalier(palier => Object.fromEntries(FAMILLE_IDS.map(id =>
        [id, part(j => j.chercheur.some(f => f.id === id && f.pieces >= palier))]))),
    }
  })
}

function tableFamilles(cycles, seeds) {
  const pct = v => `${Math.round(v * 100)} %`
  console.log(`\n=== Familles de reliques, ${seeds} graines : part des joueurs qui en tiennent au moins une ===`)
  console.log('courant : porte au chiffre · chercheur : porte ce qui réunit, avec le porté et le sac')
  console.log(`| Croisade | courant 2 | courant 4 | chercheur 2 | chercheur 4 | ${FAMILLE_IDS.map(id => `${id} 2/4`).join(' | ')} |`)
  mesurerFamilles({ cycles, seeds }).forEach(({ courant, chercheur, familles }, i) => {
    console.log(`| ${i + 1} | ${pct(courant[2])} | ${pct(courant[4])} | ${pct(chercheur[2])} | ${pct(chercheur[4])} | ` +
      `${FAMILLE_IDS.map(id => `${pct(familles[2][id])} / ${pct(familles[4][id])}`).join(' | ')} |`)
  })
}

function main() {
  const args = process.argv.slice(2)
  const valeur = nom => args.find(a => a.startsWith(`--${nom}=`))?.split('=')[1]
  const flags = new Set(args.filter(a => a.startsWith('--')))
  const pos = args.filter(a => !a.startsWith('--'))
  const cycles = Number(pos[0] ?? 4)
  const target = Number(pos[1] ?? 5)
  const relics = !flags.has('--no-relics')
  const actives = !flags.has('--no-actives')
  const seeds = Number((args.find(a => a.startsWith('--seeds=')) ?? '--seeds=1').split('=')[1])
  const opts = { relics, actives }

  console.log(`Modélisation : reliques ${relics ? 'OUI' : 'non'} · actifs ${actives ? 'OUI' : 'non'} · ${seeds} graine(s)`)
  if (flags.has('--courbe')) {
    courbe({
      ...opts,
      cycles: Number(pos[0] ?? 5),
      seeds,
      patienceSec: Number(valeur('patience') ?? 300),
      politique: flags.has('--epargnant') ? 'epargnant' : undefined,
      avantGarde: flags.has('--avant-garde'),
      sansPaliers: valeur('sans-paliers')?.split(','),
    })
    return
  }
  if (flags.has('--banc')) { banc(target, seeds); return }
  if (flags.has('--familles')) { tableFamilles(Number(pos[0] ?? 10), seeds); return }
  if (flags.has('--serments')) { tableSerments(seeds); return }
  if (flags.has('--banniere')) { tableBanniere(seeds); return }
  if (flags.has('--rythme')) { tableRythme(seeds); return }
  if (flags.has('--tir')) { bancTir(seeds); return }
  if (flags.has('--compagnonnages')) { compareCompagnonnages(seeds); return }
  if (flags.has('--or')) { goldPressure(seeds, target, opts); return }
  if (flags.has('--voies')) { compareVoies(seeds, target, opts); return }
  if (flags.has('--contres')) { compareContres(seeds, target, opts); return }
  if (flags.has('--legende')) {
    calibrateLegende(cycles, seeds, opts)
    return
  }
  if (flags.has('--curves')) {
    compareBranchCurves(cycles, seeds, target, opts)
    return
  }
  if (flags.has('--branches')) {
    const purse = Number((args.find(a => a.startsWith('--gloire=')) ?? '--gloire=83').split('=')[1])
    compareBranches(purse, seeds, target, opts)
    return
  }
  console.log('=== Détail du premier run (aucune Gloire) ===')
  const first = runUntilZoneCleared([], target, true, {}, 'croisade', { ...opts, seed: 1 })
  for (const z of first.perZone) {
    console.log(`  zone ${z.zone} ${z.name.padEnd(20)} ${String(z.ticks).padStart(7)} ticks  ${fmtDuration(z.ticks).padStart(12)}  (cumul ${fmtDuration(z.cumulative)})`)
  }
  console.log(`  troupes finales : ${TROOP_ORDER.map(id => `${id} ${first.state.counts[id]}`).join(', ')}`)

  console.log(`\n=== Cycles de prestige (Arbre de Gloire, sortie zone ${target}) ===`)
  // Avec les reliques, un run n'est plus une valeur mais une distribution : on
  // moyenne sur `seeds` graines plutôt que de conclure sur un coup de chance.
  const runs = Array.from({ length: seeds }, (_, i) => simulateCycles({ cycles, target, ...opts, seed: 1 + i * 1000 }))
  const cy = runs[0].map((_, idx) => {
    const ticks = Math.round(runs.reduce((s, r) => s + r[idx].ticks, 0) / seeds)
    const gained = Math.round(runs.reduce((s, r) => s + r[idx].gained, 0) / seeds)
    const spread = seeds > 1
      ? Math.max(...runs.map(r => r[idx].ticks)) / Math.min(...runs.map(r => r[idx].ticks))
      : null
    return { ...runs[0][idx], ticks, gained, spread }
  })
  cy.forEach((c, i) => { c.ratio = i ? c.ticks / cy[i - 1].ticks : null })
  for (const c of cy) {
    const depth = BRANCHES.map(b => {
      const d = c.nodes.filter(id => id.startsWith(b.id + '-')).length
      const e = c.echoes?.[b.id] ?? 0
      return `${b.sprite}${d}${e ? `+${e}` : ''}`
    }).join(' ')
    console.log(
      `  Croisade #${String(c.cycle).padStart(2)} : ${fmtDuration(c.ticks).padStart(12)}` +
      (c.ratio ? `  (×${c.ratio.toFixed(2)})` : '        ') +
      `  → +${String(c.gained).padStart(5)} Gloire   arbre ${depth}` +
      (c.spread ? `   écart graines ×${c.spread.toFixed(2)}` : ''),
    )
  }
  console.log('\n  Référence mesurée au navigateur (US 27, avant le rééquilibrage d US 47) : 1er cycle 10 min 11.')
}

// Exécuté directement (et non importé par un test) → on lance la mesure.
if (process.argv[1] && process.argv[1].endsWith('simulate.mjs')) main()
