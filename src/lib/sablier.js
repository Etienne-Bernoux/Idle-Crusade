export const SABLE_GARDE_MAX = 30

export function verreNeuf(taille) {
  return { taille, reste: taille }
}

export function ecouler(verre) {
  return { taille: verre.taille, reste: verre.reste - 1 }
}

export function sableCoule({ pv, anime, cache, tir, transition, fenetre, gele }) {
  return pv > 0 && anime && !cache && !tir && !transition && !fenetre && !gele
}

export function sableGarde(verre) {
  return verre ? Math.max(0, Math.min(SABLE_GARDE_MAX, Math.floor(verre.reste / 2))) : 0
}

export function verreArme(ticks, reserve, pouvoirs) {
  const recu = pouvoirs.has('reserve') ? reserve : 0
  return { verre: verreNeuf(ticks + recu), recu, reserve: 0 }
}

export function reserveDuSable(verre, coulait, pouvoirs) {
  return coulait && pouvoirs.has('reserve') ? sableGarde(verre) : 0
}

export function reprendre(pv, pvDepart, pouvoirs) {
  return pouvoirs.has('plaie') ? Math.round(pv + (pvDepart - pv) / 2) : pvDepart
}

export function retourner(verre) {
  return verreNeuf(verre.taille * 2)
}
