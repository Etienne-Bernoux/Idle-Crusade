export function verreNeuf(taille) {
  return { taille, reste: taille }
}

export function ecouler(verre) {
  return { taille: verre.taille, reste: verre.reste - 1 }
}

export function sableCoule({ pv, anime, cache, tir, transition, fenetre }) {
  return pv > 0 && anime && !cache && !tir && !transition && !fenetre
}

export function retourner(verre) {
  return verreNeuf(verre.taille * 2)
}
