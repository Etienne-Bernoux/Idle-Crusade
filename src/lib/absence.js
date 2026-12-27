import { formatNumber } from './format.js'
import { lignesRangement } from './rangement.js'

export const ABSENCE_MIN_MS = 60000

export function resumeAbsence(depart, retour) {
  if (!depart || retour.at - depart.at < ABSENCE_MIN_MS) return null
  const bilan = {
    or: retour.or - depart.or,
    ennemis: retour.ennemis - depart.ennemis,
    zones: retour.zones - depart.zones,
  }
  return bilan.or > 0 || bilan.ennemis > 0 ? bilan : null
}

export function phraseAbsence({ or, ennemis, zones, rangement }) {
  const morceaux = [
    `+${formatNumber(or)} or`,
    `${formatNumber(ennemis)} ${ennemis > 1 ? 'ennemis vaincus' : 'ennemi vaincu'}`,
    zones > 0 && `${formatNumber(zones)} ${zones > 1 ? 'zones conquises' : 'zone conquise'}`,
  ]
  return [morceaux.filter(Boolean).join(', '), ...(rangement ? lignesRangement(rangement) : [])].join(' · ')
}
