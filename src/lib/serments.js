import { TREE, treeEffects } from './tree.js'

export const SERMENTS = {
  pelerin: {
    id: 'pelerin',
    name: 'Serment du Pèlerin',
    sceau: 'Sceau du Pèlerin',
    oiseau: 'aigle',
    couleur: '#2f8a4e',
    regle: 'L\'Arbre de Gloire ne donne plus aucun bonus. Tu gardes ce qu\'il t\'a ouvert : les troupes, les compétences, le recrutement automatique et les places de reliques.',
    rappel: 'L\'Arbre dort',
    cibles: [13, 14, 15],
    effects: { sansArbre: true },
  },
  mains: {
    id: 'mains',
    name: 'Serment des Mains nues',
    sceau: 'Sceau des Mains nues',
    oiseau: 'corbeau',
    couleur: '#2f6fc4',
    regle: 'Tes reliques s\'endorment : elles n\'ont plus d\'effet. Tu les gardes, et les boss en lâchent toujours.',
    rappel: 'Les reliques dorment',
    cibles: [15, 16, 17],
    effects: { sansReliques: true },
  },
  solde: {
    id: 'solde',
    name: 'Serment de la Solde',
    sceau: 'Sceau de la Solde',
    oiseau: 'coq',
    couleur: '#8b46b0',
    regle: 'Chaque recrue coûte un million de fois plus cher. Les améliorations gardent leur prix.',
    rappel: 'Recrues hors de prix',
    cibles: [10, 15, 17],
    effects: { costMult: 1_000_000 },
  },
}

export const SERMENT_IDS = Object.keys(SERMENTS)
export const ETOILES_MAX = 3
export const MATIERES = ['en bois', 'en argent', 'en or']

const NEUTRE = { sansArbre: false, sansReliques: false, costMult: 1 }

export function sermentEffects(id) {
  return { ...NEUTRE, ...(SERMENTS[id]?.effects ?? {}) }
}

export function metaSousSerment(id, meta) {
  if (!SERMENTS[id]) return meta
  const { sansArbre, costMult } = sermentEffects(id)
  const { championUnlocked, troopsUnlocked, activesUnlocked, autoRecruit, invCapBonus } = meta
  const base = sansArbre
    ? { ...treeEffects([], {}), championUnlocked, troopsUnlocked, activesUnlocked, autoRecruit, invCapBonus }
    : meta
  return { ...base, costMult: base.costMult * costMult }
}

const NOEUDS_JURES = TREE.filter(n => !n.horsSerment)

export function noeudsManquants(treeNodes = []) {
  return NOEUDS_JURES.filter(n => !treeNodes.includes(n.id)).length
}

export function sermentsOuverts(treeNodes) {
  return noeudsManquants(treeNodes) === 0
}

export function sermentsEnVue(treeNodes, sceaux) {
  return noeudsManquants(treeNodes) <= NOEUDS_JURES.length / 2 || sceauxGagnes(sceaux).length > 0
}

const zoneValide = (n) => Number.isInteger(n) && n > 0

export function sanitizeSceaux(raw) {
  const entrees = SERMENT_IDS.map(id => [id, raw?.[id]]).filter(([, zone]) => zoneValide(zone))
  return Object.fromEntries(entrees)
}

export function recordSous(sceaux, id) {
  return sceaux?.[id] ?? 0
}

export function niveauSceau(id, record) {
  return SERMENTS[id].cibles.filter(cible => record >= cible).length
}

export function etoilesSceau(id, record) {
  return Math.min(ETOILES_MAX, Math.max(0, record - SERMENTS[id].cibles.at(-1)))
}

export function prochaineCible(id, record) {
  return SERMENTS[id].cibles.find(cible => cible > record) ?? record + 1
}

export function jurer(id, sceaux) {
  return SERMENTS[id] ? { id, cible: prochaineCible(id, recordSous(sceaux, id)) } : null
}

export function resolveSerment(raw, sceaux) {
  if (!SERMENTS[raw?.id]) return null
  return zoneValide(raw.cible) ? { id: raw.id, cible: raw.cible } : jurer(raw.id, sceaux)
}

export function sermentTenu(serment, zonesCleared) {
  return zonesCleared >= serment.cible
}

export function cibleVisee(serment, sceaux, zonesCleared) {
  if (!sermentTenu(serment, zonesCleared)) return serment.cible
  return prochaineCible(serment.id, recordSous(sceaux, serment.id))
}

export function noterZone(sceaux, serment, zonesCleared) {
  if (!serment || zonesCleared <= recordSous(sceaux, serment.id)) return sceaux
  return { ...sceaux, [serment.id]: zonesCleared }
}

export function sceauDe(sceaux, id) {
  const record = recordSous(sceaux, id)
  return { id, record, niveau: niveauSceau(id, record), etoiles: etoilesSceau(id, record) }
}

export function sceauxGagnes(sceaux) {
  return SERMENT_IDS.map(id => sceauDe(sceaux, id)).filter(s => s.niveau > 0)
}

export function sceauAmeliore(avant, apres, id) {
  const [a, b] = [sceauDe(avant, id), sceauDe(apres, id)]
  return b.niveau > a.niveau || (b.niveau > 0 && b.record > a.record && b.niveau === SERMENTS[id].cibles.length) ? b : null
}
