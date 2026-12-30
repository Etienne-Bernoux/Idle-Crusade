import { RELIQUES, RELIQUE_SLOTS } from './reliques.js'

export const PALIERS = [2, 4]

export const FAMILLES = {
  oiseleurs: {
    nom: 'Les Oiseleurs',
    court: 'les Oiseleurs',
    emoji: '🪺',
    couleur: '#5fe0d0',
    eveil: 'Les Oiseleurs s’éveillent !',
    complet: 'Les Oiseleurs sont complets !',
    pieces: { arme: ['lame_rouillee'], armure: ['heaume_terni'], banniere: ['oriflamme'], amulette: ['anneau_corbeau'] },
    paliers: {
      2: { phrase: 'Les oiseaux prennent leur temps.', effets: { passageMult: 1.5 } },
      4: { phrase: 'Les oiseaux reviennent plus vite.', effets: { attenteMult: 0.8 } },
    },
  },
  tambours: {
    nom: 'Les Tambours',
    court: 'les Tambours',
    emoji: '🪘',
    couleur: '#ff9a3d',
    eveil: 'Les Tambours s’éveillent !',
    complet: 'Les Tambours sont complets !',
    pieces: { arme: ['masse_briseur'], armure: ['gantelet_brise'], banniere: ['cor_heraut'], amulette: ['amulette_os'] },
    paliers: {
      2: { phrase: 'Ta cadence attend quand tu t’arrêtes.', effets: { silence: 4 } },
      4: { phrase: 'Ton anneau se remplit deux fois plus vite.', effets: { remplissage: 2 } },
    },
  },
  meute: {
    nom: 'La Meute',
    court: 'la Meute',
    emoji: '🌙',
    couleur: '#dfe6f5',
    eveil: 'La Meute s’éveille !',
    complet: 'La Meute est complète !',
    pieces: { arme: ['dague_traitre'], armure: ['cotte_maille'], banniere: ['banniere_loup'], amulette: ['oeil_faucon'] },
    paliers: {
      2: { phrase: 'Une deuxième cible dorée au Pas de tir.', effets: { dorees: 2 } },
      4: { phrase: 'Une troisième cible dorée, et des cibles plus grandes.', effets: { dorees: 3, cibleMult: 1.25 } },
    },
  },
  pourfendeurs: {
    nom: 'Les Pourfendeurs',
    court: 'les Pourfendeurs',
    emoji: '🌩️',
    couleur: '#ff6a6a',
    eveil: 'Les Pourfendeurs s’éveillent !',
    complet: 'Les Pourfendeurs sont complets !',
    pieces: { arme: ['epee_pourfendeuse', 'hache_brisee'], armure: ['heaume_tueur_rois'], banniere: ['oriflamme'], amulette: ['lanterne_veilleur'] },
    paliers: {
      2: { phrase: 'Plus de temps pour parer le boss.', effets: { sursis: 2 } },
      4: { phrase: 'La faille du boss reste ouverte plus longtemps.', effets: { failleTicks: 2 } },
    },
  },
}

export const FAMILLE_IDS = Object.keys(FAMILLES)

export const EFFETS_NEUTRES = Object.freeze({
  passageMult: 1, attenteMult: 1, silence: 2, remplissage: 1, dorees: 1, cibleMult: 1, sursis: 0, failleTicks: 0,
})

export function famillesDe(defId) {
  const slot = RELIQUES[defId]?.slot
  return FAMILLE_IDS.filter(id => FAMILLES[id].pieces[slot]?.includes(defId))
}

const palierDe = pieces => PALIERS.findLast(seuil => pieces >= seuil) ?? 0

export function famillesPortees(equipped = {}, slots = RELIQUE_SLOTS, serment = null) {
  return FAMILLE_IDS.map(id => {
    const pieces = slots.filter(slot => FAMILLES[id].pieces[slot].includes(equipped[slot]?.defId)).length
    return { id, ...FAMILLES[id], pieces, palier: serment ? 0 : palierDe(pieces), dort: Boolean(serment) }
  })
}

export function effetsDeFamille(portees = []) {
  return portees.reduce((effets, { id, palier }) => PALIERS
    .filter(seuil => seuil <= palier)
    .reduce((acc, seuil) => ({ ...acc, ...FAMILLES[id].paliers[seuil].effets }), effets), { ...EFFETS_NEUTRES })
}

export function paliersChanges(avant, apres) {
  return apres
    .map(f => ({ id: f.id, de: avant.find(a => a.id === f.id)?.palier ?? 0, vers: f.palier }))
    .filter(c => c.de !== c.vers)
}

export function changementsSiPortee(equipped, slots, serment, defId) {
  const porte = { ...equipped, [RELIQUES[defId].slot]: { defId } }
  return paliersChanges(famillesPortees(equipped, slots, serment), famillesPortees(porte, slots, serment))
}

export function texteChangement({ id, de, vers }) {
  const { emoji, court } = FAMILLES[id]
  const verbe = vers > de ? (vers === 4 ? 'complète' : 'réveille') : (vers ? 'affaiblit' : 'endort')
  return `${emoji} ${verbe} ${court}`
}

export function annonceFamille({ id, de, vers }) {
  if (vers <= de) return null
  const { emoji, eveil, complet } = FAMILLES[id]
  return `${emoji} ${vers === 4 ? complet : eveil}`
}

export function piecesDe(id, equipped = {}, slots = RELIQUE_SLOTS, inventory = []) {
  return RELIQUE_SLOTS.map(slot => {
    const attendues = FAMILLES[id].pieces[slot]
    if (!slots.includes(slot)) return { slot, defIds: attendues, etat: 'fermee' }
    const portee = equipped[slot]?.defId
    if (attendues.includes(portee)) return { slot, defIds: [portee], etat: 'portee' }
    const rangee = attendues.find(defId => inventory.some(r => r.defId === defId))
    return rangee ? { slot, defIds: [rangee], etat: 'sac' } : { slot, defIds: attendues, etat: 'manque' }
  })
}

export function marquesDe(defId, portees = []) {
  return famillesDe(defId).map(id => portees.find(f => f.id === id)).filter(Boolean)
}
