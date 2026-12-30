import { World, setWorldConstructor, defineParameterType, Before } from '@cucumber/cucumber'
import { RARITIES } from '../../src/lib/reliques.js'
import { TROOPS } from '../../src/lib/content.js'

const singulier = (texte) => texte.toLowerCase().replace(/s$/, '')
const parNom = (catalogue, nom) => Object.fromEntries(
  Object.entries(catalogue).map(([id, entree]) => [singulier(entree[nom]), id]))

const RARETES = { ...parNom(RARITIES, 'label'), commune: 'commun' }
const TROUPES = parNom(TROOPS, 'name')

export function lireNombre(texte) {
  return Number(texte.replace(/[ \u00a0\u202f]/g, '').replace(',', '.'))
}

defineParameterType({
  name: 'nombre',
  regexp: /\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:,\d+)?|\d+(?:,\d+)?/,
  transformer: lireNombre,
})

defineParameterType({
  name: 'rarete',
  regexp: /[Cc]ommune?s?|[Rr]ares?|[Ll]égendaires?|[Mm]ythiques?/,
  transformer: (texte) => RARETES[singulier(texte)],
})

defineParameterType({
  name: 'troupe',
  regexp: /[Pp]aysans?|[Ss]oldats?|[Cc]hevaliers?|[Cc]hampions?|[Pp]aladins?/,
  transformer: (texte) => TROUPES[singulier(texte)],
})

class Monde extends World {
  or = 0
  record = 0
  partie = {}
  page = null
  contexte = null
  erreurs = []
}

setWorldConstructor(Monde)

Before({ tags: 'not @navigateur' }, () => {
  const rangement = new Map()
  globalThis.localStorage = {
    getItem: (cle) => rangement.get(cle) ?? null,
    setItem: (cle, valeur) => { rangement.set(cle, String(valeur)) },
    removeItem: (cle) => { rangement.delete(cle) },
  }
})
