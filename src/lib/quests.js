import { ACHIEVEMENTS, normalizeSnapshot } from './achievements.js'

const QUEST_COUNT = 3

export function pickQuests(snapshot, earned = []) {
  const s = normalizeSnapshot(snapshot)
  const owned = new Set(earned)
  const nextByFamily = new Map()
  for (const a of ACHIEVEMENTS) {
    if (!a.progress || owned.has(a.id) || nextByFamily.has(a.family)) continue
    const { current, target } = a.progress(s)
    nextByFamily.set(a.family, {
      id: a.id,
      sprite: a.sprite,
      label: a.short,
      target,
      desc: a.desc,
      passive: a.passive,
      ratio: Math.min(1, Math.max(0, current / target)) || 0,
    })
  }
  const picked = []
  for (const quest of [...nextByFamily.values()].sort((a, b) => b.ratio - a.ratio)) {
    if (quest.passive && picked.some(q => q.passive)) continue
    picked.push(quest)
    if (picked.length === QUEST_COUNT) break
  }
  return picked
}
