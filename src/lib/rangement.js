import { RARITIES, RELIQUES } from './reliques.js'
import { formatNumber } from './format.js'

export function cumulRangement(avant, rapport) {
  const fusions = [...(avant?.fusions ?? []), ...(rapport?.fusions ?? [])]
  const melted = [...(avant?.melted ?? []), ...(rapport?.melted ?? [])]
  if (!fusions.length && !melted.length) return null
  return { fusions, melted, or: (avant?.or ?? 0) + (rapport?.or ?? 0) }
}

export function belleFusion(fusions) {
  const best = fusions.reduce((top, f) => RARITIES[f.relic.rarity].mult > RARITIES[top.relic.rarity].mult ? f : top)
  const chain = new Set([best])
  let from = best.from
  for (;;) {
    const step = fusions.find(f => !chain.has(f) && f.defId === best.defId && f.relic.rarity === from)
    if (!step) break
    chain.add(step)
    from = step.from
  }
  return { defId: best.defId, from, rarity: best.relic.rarity, others: fusions.length - chain.size }
}

export function phraseFusions(fusions) {
  const { defId, from, rarity, others } = belleFusion(fusions)
  const suite = others ? `, et ${formatNumber(others)} ${others > 1 ? 'autres fusions' : 'autre fusion'}` : ''
  return `${RELIQUES[defId].name} : ${RARITIES[from].label} → ${RARITIES[rarity].label}${suite}`
}

export function phraseFontes(melted, or = 0) {
  const sortes = new Map()
  for (const { defId, rarity, relics } of melted) {
    for (const { level = 0 } of relics) {
      const key = `${defId}:${rarity}:${level}`
      const sorte = sortes.get(key) ?? { defId, rarity, level, count: 0 }
      sorte.count += 1
      sortes.set(key, sorte)
    }
  }
  const noms = [...sortes.values()].map(s =>
    `${RELIQUES[s.defId].name} ${RARITIES[s.rarity].label}${s.level > 0 ? ` +${s.level}` : ''}${s.count > 1 ? ` ×${formatNumber(s.count)}` : ''}`)
  const gain = or ? ` (+${formatNumber(or)} or)` : ''
  return `${noms.length > 1 ? 'Fondues' : 'Fondue'} : ${noms.join(', ')}${gain}`
}

export function lignesRangement({ fusions, melted, or }) {
  return [
    fusions.length && `⚗️ ${phraseFusions(fusions)}`,
    melted.length && `🔥 ${phraseFontes(melted, or)}`,
  ].filter(Boolean)
}
