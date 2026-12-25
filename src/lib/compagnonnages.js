export const SEUIL_COMPAGNONNAGE = 10
export const GAIN_AINE = { parCompagnon: 0.04, max: 2 }
export const GAIN_CADET = { parCompagnon: 0.001, max: 0.02 }

export const COMPAGNONNAGES = [
  { id: 'milice', couleur: '#e8b23a', name: 'La Milice', troupes: ['paysan', 'soldat'], price: 10000 },
  { id: 'ecuyers', couleur: '#4fb0e8', name: 'Les Écuyers', troupes: ['paysan', 'chevalier'], price: 150000 },
  { id: 'lances', couleur: '#d9534f', name: 'La Lance fournie', troupes: ['soldat', 'chevalier'], price: 500000 },
  { id: 'porte-etendards', couleur: '#7ac74f', name: 'Les Porte-étendards', troupes: ['soldat', 'champion'], price: 15000000 },
  { id: 'freres', couleur: '#b57be0', name: "Les Frères d'armes", troupes: ['chevalier', 'champion'], price: 100000000 },
  { id: 'pelerins', couleur: '#f0ead2', name: 'Les Pèlerins', troupes: ['paysan', 'paladin'], price: 1000000000 },
]

const parId = Object.fromEntries(COMPAGNONNAGES.map(c => [c.id, c]))

export function compagnonnageById(id) {
  return parId[id] ?? null
}

export function gainCompagnon(id, troupe, counts = {}) {
  const c = parId[id]
  if (!c || !c.troupes.includes(troupe)) return 0
  const [aine, cadet] = c.troupes
  const { parCompagnon, max } = troupe === aine ? GAIN_AINE : GAIN_CADET
  const compagnons = counts[troupe === aine ? cadet : aine] ?? 0
  return Math.min(Math.max(0, compagnons) * parCompagnon, max)
}

export function compagnonnageMult(acquis, troupe, counts = {}) {
  return (acquis ?? []).reduce((mult, id) => mult + gainCompagnon(id, troupe, counts), 1)
}

export function compagnonnageReuni(id, counts = {}) {
  return !!parId[id]?.troupes.every(t => (counts[t] ?? 0) >= SEUIL_COMPAGNONNAGE)
}

export function buyCompagnonnage(acquis, id, gold, counts) {
  const c = parId[id]
  if (!c || acquis.includes(id) || !compagnonnageReuni(id, counts) || gold < c.price) return null
  return { gold: gold - c.price, compagnonnages: [...acquis, id] }
}

export function sanitizeCompagnonnages(raw) {
  if (!Array.isArray(raw)) return []
  return COMPAGNONNAGES.map(c => c.id).filter(id => raw.includes(id))
}
