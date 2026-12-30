import { RELIQUE_SLOTS } from './reliques.js'
import { reglesDe } from './regles.js'

export const REGLE_PLIEE = { arme: 'sablier', armure: 'sablier', banniere: 'armee', amulette: 'sablier' }

export const POUVOIRS = {
  arme: { id: 'plaie', nom: 'La plaie ouverte', sprite: '💢', phrase: 'Quand le sable est écoulé, l\'ennemi ne reprend que la moitié de ses forces.' },
  armure: { id: 'gel', nom: 'Le sable gelé', sprite: '🧊', phrase: 'Le sable s\'arrête pendant une faille.' },
  banniere: { id: 'places', nom: 'L\'appel du camp', sprite: '🎏', places: 100, phrase: '100 places de plus au combat.' },
  amulette: { id: 'reserve', nom: 'Le sable gardé', sprite: '🫙', phrase: 'La moitié du sable restant passe à l\'ennemi suivant.' },
}

export function pouvoirsActifs(equipped = {}, slots = RELIQUE_SLOTS, serment = null) {
  if (serment) return new Set()
  return new Set(slots.filter(slot => equipped[slot]?.rarity === 'mythique').map(slot => POUVOIRS[slot].id))
}

export function placesEnPlus(pouvoirs) {
  return pouvoirs.has(POUVOIRS.banniere.id) ? POUVOIRS.banniere.places : 0
}

export function sommeilDuPouvoir(slot, zone, serment = null) {
  if (serment) return 'ton Serment le fait dormir'
  if (!Number.isSafeInteger(zone)) return null
  for (let reveil = zone; reveil <= zone + 30; reveil += 1) {
    if (reglesDe(reveil).ids.includes(REGLE_PLIEE[slot])) return reveil === zone ? null : `dort jusqu'à la zone ${reveil}`
  }
  return null
}
