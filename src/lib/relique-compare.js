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
