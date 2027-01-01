import { SLOT_COUNT, describeSave, exportRaw, parseImport, readKey, slotKey } from './save.js'

export const RESCUE_HASH = '#secours'

function readable(raw) {
  try {
    const code = exportRaw(raw)
    const { ok, data } = parseImport(code)
    return ok ? { code, resume: describeSave(data) } : null
  } catch (_) {
    return null
  }
}

export function rescueSlot(raw) {
  if (!raw) return { state: 'empty', text: '', resume: null, canSlow: false }
  const found = readable(raw)
  if (!found) return { state: 'broken', text: raw, resume: null, canSlow: false }
  return { state: 'ok', text: found.code, resume: found.resume, canSlow: withSingleBuy(raw) !== null }
}

export function withSingleBuy(raw) {
  try {
    const data = JSON.parse(raw)
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null
    return (data.buyMode ?? 'x1') === 'x1' ? null : JSON.stringify({ ...data, buyMode: 'x1' })
  } catch (_) {
    return null
  }
}

export function rescueSlots() {
  return Array.from({ length: SLOT_COUNT }, (_, i) => ({ slot: i + 1, ...rescueSlot(readKey(slotKey(i + 1))) }))
}

export function setSingleBuy(slot) {
  const key = slotKey(slot)
  const next = withSingleBuy(readKey(key))
  if (!next) return false
  try {
    localStorage.setItem(key, next)
  } catch (_) {
    return false
  }
  return true
}
