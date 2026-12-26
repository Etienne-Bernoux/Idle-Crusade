import { chromium, ouvrir, jusqua, ck, titre, bilan, SAVE, URL_JEU } from './_socle.mjs'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const { ctx, page, erreurs } = await ouvrir(nav, SAVE())

titre('Icône et manifeste')
const liens = await page.evaluate(() => ({
  icone: document.querySelector('link[rel="icon"]')?.href ?? '',
  manifeste: document.querySelector('link[rel="manifest"]')?.href ?? '',
  tactile: document.querySelector('link[rel="apple-touch-icon"]')?.href ?? '',
}))
ck('la page déclare une icône d onglet', liens.icone.startsWith('data:image/svg+xml'))
ck('la page déclare un manifeste', liens.manifeste.endsWith('manifest.webmanifest'))

const manifeste = await (await ctx.request.get(liens.manifeste)).json()
ck('le manifeste s affiche en application', manifeste.display === 'standalone')
ck('le manifeste porte le nom du jeu', manifeste.name === 'Idle Crusade')
ck('le manifeste démarre sur la page du jeu', new URL(manifeste.start_url, liens.manifeste).href === URL_JEU)
const tailles = manifeste.icons.map(i => i.sizes)
ck('le manifeste a une icône de 192 et une de 512', tailles.includes('192x192') && tailles.includes('512x512'), tailles.join(' '))
ck('le manifeste a une icône masquable', manifeste.icons.some(i => i.purpose === 'maskable'))
for (const src of [...new Set(manifeste.icons.map(i => i.src)), liens.tactile]) {
  const reponse = await ctx.request.get(new URL(src, liens.manifeste).href)
  ck(`l icône ${src.split('/').pop()} est servie en PNG`, reponse.ok() && reponse.headers()['content-type'] === 'image/png')
}

titre('Hors ligne')
const controle = await jusqua(page, () => page.evaluate(async () => {
  await navigator.serviceWorker.ready
  return Boolean(navigator.serviceWorker.controller)
}))
ck('le service worker prend la page en charge', controle)
await page.reload({ waitUntil: 'domcontentloaded' })
await page.waitForSelector('.game')
await page.waitForTimeout(1500)
const fichiers = await (await ctx.request.get(new URL('./precache.json', URL_JEU).href)).json()
const gardien = fichiers.map(f => f.split('/').pop()).find(f => f.startsWith('ombres_gardien_seuil'))
const manquants = (cible) => cible.evaluate(async (fichiers) => {
  const presents = await Promise.all(fichiers.map(f => caches.match(new URL(f, location.href).href, { ignoreVary: true })))
  return fichiers.filter((_, i) => !presents[i])
}, fichiers)
await jusqua(page, async () => (await manquants(page)).length === 0, { max: 60 })
const absents = await manquants(page)
ck('tous les fichiers du jeu sont en cache', absents.length === 0, `${fichiers.length - absents.length}/${fichiers.length} ${absents.slice(0, 5).join(' ')}`)
await ctx.setOffline(true)
await page.reload({ waitUntil: 'domcontentloaded' })
const horsLigne = await jusqua(page, () => page.evaluate(() => Boolean(document.querySelector('.game'))), { max: 15 })
ck('le jeu se recharge sans réseau', horsLigne)
const police = await page.evaluate(() => document.fonts.ready.then(() => document.fonts.size > 0))
ck('les polices sont là sans réseau', police)
const jamaisVu = await page.evaluate(src => new Promise(res => {
  const i = new Image()
  i.onload = () => res(i.naturalWidth)
  i.onerror = () => res(0)
  i.src = src
}), `./assets/${gardien}`)
ck('un ennemi jamais rencontré s affiche sans réseau', jamaisVu > 0, `${gardien} ${jamaisVu}`)
await ctx.setOffline(false)
ck('aucune erreur dans la console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))

titre('Hors ligne après une seule visite')
const premiere = await ouvrir(nav, SAVE())
await jusqua(premiere.page, async () => (await manquants(premiere.page)).length === 0, { max: 60 })
const oublies = await manquants(premiere.page)
ck('la page, le manifeste et les icônes sont gardés dès la première visite', oublies.length === 0
  && ['./', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'].every(f => fichiers.includes(f)), oublies.slice(0, 5).join(' '))
await premiere.ctx.setOffline(true)
const rechargee = await premiere.page.reload({ waitUntil: 'domcontentloaded' }).then(() => true, () => false)
const jeu = rechargee && await jusqua(premiere.page, () => premiere.page.evaluate(() => Boolean(document.querySelector('.game'))), { max: 15 })
ck('le jeu s affiche sans réseau au retour', jeu)
if (jeu) {
  const hors = await premiere.page.evaluate(() => Promise.all(['./manifest.webmanifest', './icon-192.png']
    .map(f => fetch(f).then(r => r.ok, () => false))))
  ck('le manifeste et l icône répondent sans réseau', hors.every(Boolean))
}

await nav.close()
bilan()
