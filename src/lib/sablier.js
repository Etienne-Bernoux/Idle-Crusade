export function verreNeuf(taille) {
  return { taille, reste: taille }
}

export function ecouler(verre) {
  return { taille: verre.taille, reste: verre.reste - 1 }
}

export function retourner(verre) {
  return verreNeuf(verre.taille * 2)
}
