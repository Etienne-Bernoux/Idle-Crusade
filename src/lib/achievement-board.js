import { ACHIEVEMENTS, achievementEffects, normalizeSnapshot, progress } from './achievements.js'

const FAMILY_TITLES = {
  'troupe-paysan': 'Paysans',
  'troupe-soldat': 'Soldats',
  'troupe-chevalier': 'Chevaliers',
  'troupe-champion': 'Champions',
  profondeur: 'Zones conquises',
  boss: 'Boss terrassés',
  vagues: 'Vagues vaincues',
  crit: 'Coups critiques',
  actifs: 'Actifs déclenchés',
  reliques: 'Reliques trouvées',
  legendaires: 'Reliques légendaires',
  forge: 'Forges',
  fusion: 'Fusions',
  or: 'Or amassé',
  croisade: 'Croisades',
  legende: 'Légendes',
  arbre: 'Arbre de Gloire',
  pantheon: 'Panthéon',
  ameliorations: 'Améliorations',
  'familles-completes': 'Familles au complet',
  'troupes-legendaires': 'Troupes légendaires',
}

export const BONUS_LABELS = {
  dmgMult: 'Dégâts des troupes et de la Frappe',
  goldMult: 'Or des ennemis vaincus',
  relicMult: 'Effet de tes reliques',
  gloireMult: 'Gloire gagnée en Croisade',
}

export function achievementBoard(snapshot, earned = []) {
  const s = normalizeSnapshot(snapshot)
  const owned = new Set(earned)
  const byFamily = new Map()
  const uniques = []
  for (const a of ACHIEVEMENTS) {
    const row = { ...a, done: owned.has(a.id) }
    if (!a.family) {
      uniques.push(row)
      continue
    }
    if (!byFamily.has(a.family)) byFamily.set(a.family, [])
    byFamily.get(a.family).push(row)
  }
  const families = [...byFamily].map(([id, rows]) => {
    const next = rows.find(r => !r.done) ?? null
    const done = rows.filter(r => r.done)
    const { current, target } = next ? next.progress(s) : { current: 0, target: 0 }
    return {
      id,
      title: FAMILY_TITLES[id] ?? id,
      sprite: rows[0].sprite,
      total: rows.length,
      done,
      next,
      current: Math.min(current, target),
      target,
      ratio: target > 0 ? Math.min(1, Math.max(0, current / target)) : 1,
    }
  })
  const effects = achievementEffects(earned)
  return {
    count: progress(earned),
    bonus: Object.entries(BONUS_LABELS)
      .map(([stat, label]) => ({ stat, label, value: effects[stat] }))
      .filter(b => b.value > 1),
    open: families.filter(f => f.next),
    complete: families.filter(f => !f.next),
    uniques,
  }
}
