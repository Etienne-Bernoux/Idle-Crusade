#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SON_IDS } from '../src/lib/audio.js'

const OUT_DIR = fileURLToPath(new URL('../src/assets/sounds/', import.meta.url))
const RAW_DIR = join(OUT_DIR, 'raw')
const USAGE = `Usage: npm run sounds
Requires macOS (encodes with /usr/bin/afconvert).
Reads src/assets/sounds/raw/<id>.wav, writes src/assets/sounds/<id>.m4a.
Ids: ${SON_IDS.join(', ')}`

const MAX_SECONDS = {
  frappe: 0.18,
  tambour: 0.24,
  critique: 0.4,
  mobMort: 0.4,
  bossMort: 1.2,
  recrutement: 0.3,
  relique: 0.6,
  legendaire: 1.6,
  succes: 1.6,
  telegraphe: 0.55,
  faille: 0.8,
  prestige: 2.6,
  marteau: 0.4,
  arc: 0.2,
  cible: 0.24,
  mouche: 0.5,
}
const PEAK = 0.89
const SILENCE_RATIO = 0.02
const BITRATE = 64000

function readWav(buffer) {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WAVE') throw new Error('not a WAV file')
  let format
  let data
  for (let at = 12; at + 8 <= buffer.length;) {
    const id = buffer.toString('ascii', at, at + 4)
    const size = buffer.readUInt32LE(at + 4)
    const body = buffer.subarray(at + 8, at + 8 + size)
    if (id === 'fmt ') format = { channels: body.readUInt16LE(2), rate: body.readUInt32LE(4), bits: body.readUInt16LE(14), tag: body.readUInt16LE(0) }
    if (id === 'data') data = body
    at += 8 + size + (size % 2)
  }
  if (!format || !data) throw new Error('incomplete WAV file')
  const bytes = format.bits / 8
  const float = format.bits === 32 && format.tag !== 1
  const read = float ? i => data.readFloatLE(i) : i => data.readIntLE(i, bytes) / 2 ** (format.bits - 1)
  const frames = Math.floor(data.length / (bytes * format.channels))
  const mono = new Float64Array(frames)
  for (let f = 0; f < frames; f++) {
    let sum = 0
    for (let c = 0; c < format.channels; c++) sum += read((f * format.channels + c) * bytes)
    mono[f] = sum / format.channels
  }
  return { rate: format.rate, samples: mono }
}

function shape({ rate, samples }, maxSeconds) {
  const peak = samples.reduce((max, x) => Math.max(max, Math.abs(x)), 0)
  if (!peak) throw new Error('silent file')
  const audible = x => Math.abs(x) > peak * SILENCE_RATIO
  const start = Math.max(0, samples.findIndex(audible) - Math.round(rate * 0.002))
  const last = samples.findLastIndex(audible) + Math.round(rate * 0.01)
  const cut = samples.slice(start, Math.min(last, start + Math.round(rate * maxSeconds), samples.length))
  const cutPeak = cut.reduce((max, x) => Math.max(max, Math.abs(x)), 0)
  const fadeIn = Math.round(rate * 0.002)
  const fadeOut = Math.min(Math.round(cut.length * 0.35), Math.round(rate * 0.25))
  return cut.map((x, i) => x * (PEAK / cutPeak) * Math.min(1, i / fadeIn) * Math.min(1, (cut.length - 1 - i) / fadeOut))
}

function writeWav(samples, rate) {
  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + samples.length * 2, 4)
  header.write('WAVEfmt ', 8)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(1, 22)
  header.writeUInt32LE(rate, 24)
  header.writeUInt32LE(rate * 2, 28)
  header.writeUInt16LE(2, 32)
  header.writeUInt16LE(16, 34)
  header.write('data', 36)
  header.writeUInt32LE(samples.length * 2, 40)
  const body = Buffer.alloc(samples.length * 2)
  samples.forEach((x, i) => body.writeInt16LE(Math.round(x * 32767), i * 2))
  return Buffer.concat([header, body])
}

if (process.platform !== 'darwin' || !existsSync(RAW_DIR)) {
  console.error(USAGE)
  process.exit(1)
}

const work = await mkdtemp(join(tmpdir(), 'sounds-'))
let total = 0
for (const file of (await readdir(RAW_DIR)).filter(f => f.endsWith('.wav')).sort()) {
  const id = basename(file, '.wav')
  if (!SON_IDS.includes(id)) continue
  const wav = readWav(await readFile(join(RAW_DIR, file)))
  const samples = shape(wav, MAX_SECONDS[id])
  const shaped = join(work, `${id}.wav`)
  const target = join(OUT_DIR, `${id}.m4a`)
  await writeFile(shaped, writeWav(samples, wav.rate))
  execFileSync('/usr/bin/afconvert', ['-f', 'm4af', '-d', 'aac', '-b', String(BITRATE), '-q', '127', shaped, target])
  const { size } = await stat(target)
  total += size
  console.log(`${id.padEnd(12)} ${(samples.length / wav.rate).toFixed(3)} s  ${size} bytes`)
}
await rm(work, { recursive: true, force: true })
console.log(`total ${total} bytes`)
