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

const worn = (row) => (row.relic ? row.effect : null)

export function upgradeSlots(rows, items) {
  return rows
    .filter(row => items.some(item => item.slot === row.slot && UPGRADES.has(compareRelic(item.effect, worn(row)))))
    .map(row => row.slot)
}

export function rankCandidates(row, items) {
  return items
    .map(item => ({ ...item, verdict: row ? compareRelic(item.effect, worn(row)) : null }))
    .sort((a, b) => (RANK[a.verdict] ?? 0) - (RANK[b.verdict] ?? 0) || b.effect.pct - a.effect.pct)
}
