export const TIR_ZONE = 2
export const MANCHE_MS = 12000
export const DECOMPTE_MS = 1500
export const ENCOCHE_MS = 220
export const BONUS_MS = 30000
export const RECHARGE_MS = 120000
export const MULT_MIN = 1.2
export const MULT_MAX = 2
export const SCORE_PLEIN = 2000
export const POINTS = { bord: 10, anneau: 25, mouche: 50, doree: 150 }
export const MARGE = 6

const RAYONS = { large: 46, moyenne: 38, vive: 32, doree: 30 }
const LARGE_ECRAN = 600
const GROSSISSEMENT = 1.35
const LEVEE_MS = 160
const MOUCHE = 0.32
const ANNEAU = 0.66
const HAUTEURS = [0.17, 0.35, 0.53]
const PREMIERE = { id: 0, taille: 'large', mode: 'surgit', x: 0.5, y: 0.36, ne: 0, duree: 3200 }
const ACTES = [
  { de: 700, a: 4000, pas: 1100, taille: 'large', traversee: 4600, surgit: 0, pose: 0, onde: 0 },
  { de: 4000, a: 8600, pas: 720, taille: 'moyenne', traversee: 3300, surgit: 0.35, pose: 1700, onde: 0.04 },
  { de: 8600, a: 11500, pas: 400, taille: 'vive', traversee: 2400, surgit: 0.35, pose: 1300, onde: 0.05 },
]
export const DERNIERE_VOLEE_MS = ACTES.at(-1).de

export function tirNeuf() {
  return { mult: 1, ticks: 0, recharge: 0, record: 0 }
}

export function tirDebloque(deepestEver) {
  return deepestEver >= TIR_ZONE
}

export function multDuScore(score) {
  if (!(score > 0)) return 1
  const part = Math.min(1, score / SCORE_PLEIN)
  return Math.floor((MULT_MIN + (MULT_MAX - MULT_MIN) * part) * 10 + 1e-6) / 10
}

export function etoilesDuTir(mult) {
  return mult >= 1.8 ? 3 : mult >= 1.5 ? 2 : mult > 1 ? 1 : 0
}

function enTicks(ms, tickMs) {
  return Math.round(ms / tickMs)
}

export function tirGagne(tir, score, tickMs) {
  if (!(score > 0)) return tir
  return {
    mult: multDuScore(score),
    ticks: enTicks(BONUS_MS, tickMs),
    recharge: enTicks(RECHARGE_MS, tickMs),
    record: Math.max(tir.record, score),
  }
}

export function tirMult(tir) {
  return tir.ticks > 0 ? tir.mult : 1
}

export function tirSuivant(tir) {
  if (tir.ticks <= 0) return tir
  return tir.ticks > 1 ? { ...tir, ticks: tir.ticks - 1 } : tirSansBonus(tir)
}

export function tirSansBonus(tir) {
  return { ...tir, mult: 1, ticks: 0 }
}

export function tirRecharge(tir, ticks) {
  return tir.recharge > 0 ? { ...tir, recharge: Math.max(0, tir.recharge - ticks) } : tir
}

export function tirPret(tir) {
  return tir.recharge <= 0
}

function borne(brut, max) {
  return Number.isFinite(brut) ? Math.min(max, Math.max(0, Math.floor(brut))) : 0
}

export function tirRepris(brut, tickMs, absenceMs = 0) {
  if (!brut || typeof brut !== 'object') return tirNeuf()
  const mult = Number.isFinite(brut.mult) ? Math.min(MULT_MAX, Math.max(1, brut.mult)) : 1
  const ticks = mult > 1 ? borne(brut.ticks, enTicks(BONUS_MS, tickMs)) : 0
  return {
    mult: ticks > 0 ? mult : 1,
    ticks,
    recharge: Math.max(0, borne(brut.recharge, enTicks(RECHARGE_MS, tickMs)) - borne(absenceMs / tickMs, Number.MAX_SAFE_INTEGER)),
    record: borne(brut.record, Number.MAX_SAFE_INTEGER),
  }
}

function hasard(graine) {
  let a = graine >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), a | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const RENFORTS = [{ de: 1500, jusqua: 2600 }, { de: 8200, jusqua: 8900 }]

export function planDeTir(graine, { dorees = 1, cibleMult = 1 } = {}) {
  const rng = hasard(graine)
  const plan = [PREMIERE]
  let ligne = 0
  let cote = rng() < 0.5
  for (const acte of ACTES) {
    for (let ne = acte.de; ne < acte.a; ne += acte.pas) {
      ligne = (ligne + 1 + Math.floor(rng() * 2)) % HAUTEURS.length
      const id = plan.length
      if (rng() < acte.surgit) {
        cote = !cote
        plan.push({ id, taille: acte.taille, mode: 'surgit', x: (cote ? 0 : 0.55) + rng() * 0.45, y: HAUTEURS[ligne], ne, duree: acte.pose })
      } else {
        plan.push({ id, taille: acte.taille, mode: 'glisse', sens: ligne % 2 ? -1 : 1, y: HAUTEURS[ligne], onde: acte.onde, ne, duree: acte.traversee })
      }
    }
  }
  const doree = (ne) => ({ id: plan.length, taille: 'doree', mode: 'glisse', sens: rng() < 0.5 ? 1 : -1, y: 0.26, onde: 0.12, ne, duree: 2700, ...(dorees > 1 && { lune: true }) })
  plan.push(doree(4600 + Math.floor(rng() * 2600)))
  for (const { de, jusqua } of RENFORTS.slice(0, dorees - 1)) {
    const ne = de + Math.floor(rng() * (jusqua - de))
    plan.push(doree(ne))
  }
  return cibleMult > 1 ? plan.map(c => ({ ...c, gros: cibleMult })) : plan
}

export function placeCible(cible, t, champ) {
  const age = t - cible.ne
  if (age < 0 || age > cible.duree) return null
  const r = RAYONS[cible.taille] * (champ.w >= LARGE_ECRAN ? GROSSISSEMENT : 1) * (cible.gros ?? 1)
  if (cible.mode === 'surgit') {
    const leve = Math.min(1, age / LEVEE_MS, (cible.duree - age) / LEVEE_MS)
    return { x: r + cible.x * (champ.w - 2 * r), y: Math.max(r, cible.y * champ.h), r, leve }
  }
  const part = age / cible.duree
  const avance = cible.sens > 0 ? part : 1 - part
  const y = champ.h * (cible.y + cible.onde * Math.sin(part * Math.PI * 4))
  return { x: avance * (champ.w + 2 * r) - r, y: Math.max(r, y), r, leve: 1 }
}

export function mancheNeuve(graine, options) {
  return { plan: planDeTir(graine, options), t: 0, decompte: DECOMPTE_MS, pret: 0, score: 0, serie: 0, meilleure: 0, tirs: 0, touchees: [], finie: false }
}

export function mancheAvance(manche, dt) {
  if (manche.finie) return manche
  if (manche.decompte > 0) return { ...manche, decompte: Math.max(0, manche.decompte - dt) }
  const t = Math.min(MANCHE_MS, manche.t + dt)
  return { ...manche, t, finie: t >= MANCHE_MS }
}

export function mancheReprise(manche) {
  return manche.finie ? manche : { ...manche, decompte: DECOMPTE_MS }
}

export function ciblesVisibles(manche, champ) {
  return manche.plan
    .filter(c => !manche.touchees.includes(c.id))
    .map(c => ({ ...c, place: placeCible(c, manche.t, champ) }))
    .filter(c => c.place)
}

export function multDeSerie(serie) {
  return serie >= 6 ? 3 : serie >= 3 ? 2 : 1
}

export function zoneTouchee(distance, r) {
  if (distance <= r * MOUCHE) return 'mouche'
  if (distance <= r * ANNEAU) return 'anneau'
  return distance <= r + MARGE ? 'bord' : null
}

export function decocher(manche, point, champ) {
  if (manche.finie || manche.decompte > 0 || manche.t < manche.pret) return { manche, tir: null }
  const visee = ciblesVisibles(manche, champ)
    .map(c => ({ cible: c, distance: Math.hypot(point.x - c.place.x, point.y - c.place.y) }))
    .map(v => ({ ...v, zone: zoneTouchee(v.distance, v.cible.place.r) }))
    .filter(v => v.zone)
    .sort((a, b) => (b.cible.taille === 'doree') - (a.cible.taille === 'doree')
      || a.distance / a.cible.place.r - b.distance / b.cible.place.r)[0]
  const suite = { ...manche, tirs: manche.tirs + 1, pret: manche.t + ENCOCHE_MS }
  if (!visee) return { manche: { ...suite, serie: 0 }, tir: { zone: null, points: 0, serie: 0, mult: 1, cible: null } }
  const serie = manche.serie + 1
  const mult = multDeSerie(serie)
  const points = (visee.cible.taille === 'doree' ? POINTS.doree : POINTS[visee.zone]) * mult
  return {
    manche: {
      ...suite,
      serie,
      meilleure: Math.max(manche.meilleure, serie),
      score: manche.score + points,
      touchees: [...manche.touchees, visee.cible.id],
    },
    tir: { zone: visee.zone, points, serie, mult, cible: visee.cible },
  }
}
