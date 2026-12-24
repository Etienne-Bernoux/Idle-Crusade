export function wearStage(ratio) {
  if (ratio <= 0.25) return 3
  if (ratio <= 0.5) return 2
  return ratio <= 0.75 ? 1 : 0
}
