import sharp from 'sharp'

const MAX_MIN_LUMA = 150
const FLOOR_MIN_LUMA = 70
const BACKDROP_SLACK = 20
const MAX_CHROMA = 38
const OUT_SIZE = 512
const MARGIN = 0.06
const MIN_ISLAND_SHARE = 0.02
const HOLE_MIN_LUMA = 232
const HOLE_MAX_CHROMA = 14
const MIN_HOLE_SHARE = 0.0004

function lumaAt(data, i) {
  return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
}

function backdropFloor(data, w) {
  const lumas = []
  for (let x = 0; x < w; x++) lumas.push(lumaAt(data, x * 4))
  lumas.sort((a, b) => a - b)
  const darkest = lumas[Math.floor(lumas.length * 0.05)]
  return Math.max(FLOOR_MIN_LUMA, Math.min(MAX_MIN_LUMA, darkest - BACKDROP_SLACK))
}

function isBackdrop(data, i, minLuma) {
  const r = data[i], g = data[i + 1], b = data[i + 2]
  const chroma = Math.max(r, g, b) - Math.min(r, g, b)
  return lumaAt(data, i) >= minLuma && chroma <= MAX_CHROMA
}

function isHole(data, i) {
  const r = data[i], g = data[i + 1], b = data[i + 2]
  const chroma = Math.max(r, g, b) - Math.min(r, g, b)
  return lumaAt(data, i) >= HOLE_MIN_LUMA && chroma <= HOLE_MAX_CHROMA
}

function components(w, h, inside) {
  const label = new Int32Array(w * h)
  const sizes = [0]
  for (let start = 0; start < w * h; start++) {
    if (label[start] || !inside(start)) continue
    const id = sizes.length
    let size = 0
    const todo = [start]
    label[start] = id
    while (todo.length) {
      const p = todo.pop()
      size += 1
      const x = p % w, y = (p - x) / w
      for (const q of [x + 1 < w ? p + 1 : -1, x > 0 ? p - 1 : -1, y + 1 < h ? p + w : -1, y > 0 ? p - w : -1]) {
        if (q < 0 || label[q] || !inside(q)) continue
        label[q] = id
        todo.push(q)
      }
    }
    sizes.push(size)
  }
  return { label, sizes }
}

export async function cutout(inPath, outPath, { holes = false, solo = false } = {}) {
  const { data, info } = await sharp(inPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  const minLuma = backdropFloor(data, w)
  const seen = new Uint8Array(w * h)
  const stack = []
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return
    const p = y * w + x
    if (seen[p]) return
    seen[p] = 1
    if (isBackdrop(data, p * 4, minLuma)) stack.push(p)
  }
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1) }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y) }
  let removed = 0
  while (stack.length) {
    const p = stack.pop()
    data[p * 4 + 3] = 0
    removed += 1
    const x = p % w, y = (p - x) / w
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1)
  }

  if (holes) {
    const { label, sizes } = components(w, h, p => data[p * 4 + 3] !== 0 && isHole(data, p * 4))
    const from = w * h * MIN_HOLE_SHARE
    for (let p = 0; p < w * h; p++) {
      if (label[p] && sizes[label[p]] >= from) data[p * 4 + 3] = 0
    }
  }

  const { label, sizes } = components(w, h, p => data[p * 4 + 3] !== 0)
  const biggest = Math.max(...sizes)
  const keepFrom = solo ? biggest : biggest * MIN_ISLAND_SHARE
  for (let p = 0; p < w * h; p++) {
    if (label[p] && sizes[label[p]] < keepFrom) data[p * 4 + 3] = 0
  }

  const cut = await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 1 })
    .png()
    .toBuffer()
  const inner = Math.round(OUT_SIZE * (1 - 2 * MARGIN))
  const fitted = await sharp(cut).resize(inner, inner, { fit: 'inside' }).toBuffer({ resolveWithObject: true })
  const left = Math.round((OUT_SIZE - fitted.info.width) / 2)
  const top = OUT_SIZE - Math.round(OUT_SIZE * MARGIN) - fitted.info.height
  await sharp({ create: { width: OUT_SIZE, height: OUT_SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: fitted.data, left, top }])
    .png()
    .toFile(outPath)
  return { removedPct: Math.round((removed * 100) / (w * h)) }
}

if (process.argv[1] && process.argv[1].endsWith('cutout-sprite.mjs')) {
  const args = process.argv.slice(2)
  const [inPath, outPath] = args.filter(a => !a.startsWith('--'))
  if (!inPath || !outPath) {
    console.error('Usage : node scripts/cutout-sprite.mjs <in.png> <out.png> [--holes] [--solo]')
    process.exit(1)
  }
  const { removedPct } = await cutout(inPath, outPath, { holes: args.includes('--holes'), solo: args.includes('--solo') })
  console.log(`${inPath} → ${outPath} (${removedPct} % de fond retiré)`)
}
