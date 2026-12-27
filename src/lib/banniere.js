import { SERMENTS, sceauDe, sceauxGagnes } from './serments.js'

export const NOMS_OISEAUX = { aigle: 'l\'aigle', coq: 'le coq', corbeau: 'le corbeau' }

const sceauDeLOiseau = (oiseau, sceaux) => sceauxGagnes(sceaux).find(s => SERMENTS[s.id].oiseau === oiseau) ?? null

export function oiseauAppris(oiseau, sceaux) {
  return sceauDeLOiseau(oiseau, sceaux) !== null
}

export function peutPercher(oiseau, { sceaux, serment = null, garde = null }) {
  return !serment && !garde && oiseauAppris(oiseau, sceaux)
}

export function apresBoss(garde, sceaux) {
  return sceauDeLOiseau(garde, sceaux)?.niveau > 1 ? garde : null
}

export function peutRelacher(garde, actifsDebloques) {
  if (!garde) return false
  return garde !== 'corbeau' || actifsDebloques.some(a => !a.ready)
}

export function etendardActif(sceaux, garde = null) {
  if (garde) return sceauDeLOiseau(garde, sceaux)
  return [...sceauxGagnes(sceaux)].sort((a, b) => b.niveau - a.niveau || b.etoiles - a.etoiles)[0] ?? null
}

export function oiseauRepris(brut, { sceaux, serment = null }) {
  return peutPercher(brut, { sceaux, serment }) ? brut : null
}

export function dureeDeGarde(oiseau, sceaux) {
  return apresBoss(oiseau, sceaux) ? 'jusqu\'à la fin de la Croisade' : 'jusqu\'au prochain boss'
}

export function gerbesDEnvol(oiseau, sceaux) {
  const sceau = sceauDeLOiseau(oiseau, sceaux)
  return sceau?.niveau === 3 ? 1 + sceau.etoiles : 0
}
