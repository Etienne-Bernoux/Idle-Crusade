import { Worker, isMainThread, parentPort } from 'node:worker_threads'
import { availableParallelism } from 'node:os'
import { campagne, mesurerSerments, dureesDeRun, meilleurStuff, runUntilZoneCleared, mesurerRythme, mesurerBanniere } from './simulate.mjs'

export const SEEDS = Number(process.env.SEEDS ?? 200)
const FIRST = Number(process.env.SEED_SET ?? 0) * SEEDS
const CHUNK = 5

const withoutTrace = croisades => croisades.map(parties => parties.map(({ trace, ...partie }) => partie))

const JOBS = {
  campaign: ({ first, seeds, options }) => withoutTrace(campagne({ ...options, premiere: first, seeds })),
  career: ({ first, seeds }) => {
    const croisades = campagne({ cycles: 10, premiere: first, seeds })
    const [arbre, dernier] = ['arbre', 'dernier'].map(depuis => mesurerSerments({ depuis, seeds, premiere: first, croisades }))
    const banniere = mesurerBanniere({ seeds, premiere: first, croisades })
    return { croisades: withoutTrace(croisades), arbre, dernier, banniere }
  },
  durations: ({ first, seeds, options }) => dureesDeRun({ ...options, premiere: first, seeds }),
  bestGear: ({ args }) => meilleurStuff(...args),
  rhythm: ({ first, seeds, options }) => mesurerRythme({ ...options, premiere: first, seeds, joueurs: ['absent', 'occasionnel', 'parfait'] }),
  bossTicks: ({ first, seeds, treeNodes, faille, options }) => Array.from({ length: seeds }, (_, i) => {
    const trace = { events: [], waves: [] }
    runUntilZoneCleared(treeNodes, 16, true, {}, 'croisade', { ...options, seed: 1 + first + i, faille, trace, relics: false, actives: false })
    return trace.waves.filter(w => w.boss).reduce((s, w) => s + w.ticks, 0)
  }),
  zonePace: ({ first, seeds, treeNodes, target }) => Array.from({ length: seeds }, (_, i) => {
    const { ticks, perZone } = runUntilZoneCleared(treeNodes, target, true, {}, 'croisade', { seed: 1 + first + i })
    return { ticks, pace: perZone.map(z => z.ticks / z.waves) }
  }),
}

if (!isMainThread) {
  parentPort.on('message', ({ job, params }) => parentPort.postMessage(JOBS[job](params)))
}

const queue = []
const idle = []
let started = 0

function next(worker) {
  const task = queue.shift()
  if (!task) {
    worker.unref()
    idle.push(worker)
    return
  }
  worker.ref()
  worker.task = task
  worker.postMessage({ job: task.job, params: task.params })
}

function run(job, params) {
  return new Promise((resolve, reject) => {
    queue.push({ job, params, resolve, reject })
    if (idle.length) return next(idle.pop())
    if (started >= availableParallelism()) return
    started++
    const worker = new Worker(new URL(import.meta.url))
    worker.on('message', result => {
      worker.task.resolve(result)
      next(worker)
    })
    worker.on('error', error => worker.task.reject(error))
    next(worker)
  })
}

const inChunks = (job, params = {}, from = FIRST, count = SEEDS) => Promise.all(Array.from({ length: Math.ceil(count / CHUNK) }, (_, i) =>
  run(job, { ...params, first: from + i * CHUNK, seeds: Math.min(CHUNK, count - i * CHUNK) })))

const mergeCampaigns = chunks => chunks[0].map((_, c) => chunks.flatMap(croisades => croisades[c]))

const mergeOaths = chunks => chunks[0].map(({ id, cibles }, i) => ({
  id,
  troupes: chunks.flatMap(serments => serments[i].troupes),
  cibles: cibles.map(({ zone }, k) => ({
    zone,
    minutes: chunks.flatMap(serments => serments[i].cibles[k].minutes),
    libre: chunks.flatMap(serments => serments[i].cibles[k].libre),
  })),
}))

const mergeSeries = chunks => Object.fromEntries(Object.keys(chunks[0])
  .map(nom => [nom, chunks.flatMap(series => series[nom])]))

export const sampleCampaign = options => inChunks('campaign', { options }).then(mergeCampaigns)

export const sampleFurtherCampaign = (options, total) => inChunks('campaign', { options }, FIRST + SEEDS, total - SEEDS)
  .then(chunks => chunks.length ? mergeCampaigns(chunks) : [])

export const sampleCareer = () => inChunks('career').then(chunks => ({
  croisades: mergeCampaigns(chunks.map(c => c.croisades)),
  arbre: mergeOaths(chunks.map(c => c.arbre)),
  dernier: mergeOaths(chunks.map(c => c.dernier)),
  banniere: mergeSeries(chunks.map(c => c.banniere)),
}))

export const sampleRhythm = options => inChunks('rhythm', { options }).then(chunks => chunks[0].map(({ cycle, joueurs }, i) => ({
  cycle,
  joueurs: Object.fromEntries(Object.keys(joueurs).map(id => [id, chunks.flatMap(mesures => mesures[i].joueurs[id])])),
})))

export const sampleBossTicks = (treeNodes, faille, options) => inChunks('bossTicks', { treeNodes, faille, options }).then(chunks => chunks.flat())

export const sampleZonePace = (treeNodes, target) => inChunks('zonePace', { treeNodes, target }).then(chunks => {
  const runs = chunks.flat()
  const mean = values => values.reduce((a, b) => a + b, 0) / values.length
  return { ticks: mean(runs.map(r => r.ticks)), pace: runs[0].pace.map((_, z) => mean(runs.map(r => r.pace[z]))) }
})

const bare = {}
const meanDuration = options => inChunks('durations', { options }).then(chunks => chunks.flat().reduce((a, b) => a + b, 0) / SEEDS)

export async function sampleSpeed({ target = 5, ...options }) {
  bare[target] ??= meanDuration({ target })
  const [naked, geared] = await Promise.all([bare[target], meanDuration({ target, ...options })])
  return naked / geared
}

export const findBestGear = (...args) => run('bestGear', { args })
