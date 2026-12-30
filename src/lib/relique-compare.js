export const VERDICTS = {
  mieux: { signe: '▲', texte: 'mieux' },
  moins: { signe: '▼', texte: 'moins bien' },
  egal: { signe: '=', texte: 'pareil' },
  autre: { signe: '↔', texte: 'autre effet' },
  libre: { signe: '✚', texte: 'emplacement libre' },
}

export function compareRelic(candidate, current) {
  if (!current) return 'libre'
  if (candidate.type !== current.type || candidate.contre !== current.contre) return 'autre'
  if (candidate.pct > current.pct) return 'mieux'
  if (candidate.pct < current.pct) return 'moins'
  return 'egal'
}

const RANK = { libre: 0, mieux: 0, egal: 1, autre: 2, moins: 3 }
const UPGRADES = new Set(['libre', 'mieux'])

const mythicFirst = (item) => (item.relic?.rarity === 'mythique' ? 0 : 1)

const worn = (row) => (row.relic ? row.effect : null)

export function upgradeSlots(rows, items) {
  return rows
    .filter(row => items.some(item => item.slot === row.slot && !item.endort && UPGRADES.has(compareRelic(item.effect, worn(row)))))
    .map(row => row.slot)
}

export const meilleur = ranked => ranked.find(item => item.verdict === 'mieux' && !item.endort)

export function rankCandidates(row, items) {
  return items
    .map(item => ({ ...item, verdict: row ? compareRelic(item.effect, worn(row)) : null }))
    .sort((a, b) => (RANK[a.verdict] ?? 0) - (RANK[b.verdict] ?? 0) || b.effect.pct - a.effect.pct || mythicFirst(a) - mythicFirst(b))
}

export const NO_FILTER = { slot: null, rarity: null, better: false }

export const isFiltered = filter => Boolean(filter.slot || filter.rarity || filter.better)

export function toggleFilter(filter, key, value) {
  return { ...filter, [key]: filter[key] === value ? NO_FILTER[key] : value }
}

export function filterSections(sections, filter) {
  if (!isFiltered(filter)) return sections
  return sections
    .filter(section => !filter.slot || section.slot === filter.slot)
    .map(section => ({
      ...section,
      list: section.list.filter(item => (!filter.rarity || item.relic.rarity === filter.rarity)
        && (!filter.better || UPGRADES.has(item.verdict))),
    }))
    .filter(section => section.list.length)
}
