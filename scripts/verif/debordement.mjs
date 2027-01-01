// Sonde : un or qui dépasse les flottants fige-t-il le jeu ?
//
// En mode MAX, un budget infini faisait boucler le rendu de la Caserne sans fin,
// et la partie enregistrée refigeait l'onglet à chaque rechargement.
import { chromium, SAVE, URL_JEU, save, jusqua, ck, titre, bilan } from './_socle.mjs'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const REPONSE_MS = 5000

const borne = promesse => Promise.race([
  promesse.catch(() => null),
  new Promise(resolve => setTimeout(() => resolve(null), REPONSE_MS)),
])

async function charger(partie) {
  const ctx = await nav.newContext({ viewport: { width: 375, height: 812 } })
  await ctx.addInitScript(([valeur]) => {
    if (sessionStorage.getItem('posee')) return
    localStorage.setItem('croisade.save', valeur)
    sessionStorage.setItem('posee', '1')
  }, [JSON.stringify(partie)])
  const page = await ctx.newPage()
  const erreurs = []
  page.on('pageerror', e => erreurs.push(String(e)))
  await page.goto(URL_JEU, { waitUntil: 'domcontentloaded' })
  return { ctx, page, erreurs }
}

async function verifier(page, moment, attendu = /e308/) {
  const repond = await borne(page.waitForTimeout(2500).then(() => page.evaluate(() => true)))
  ck(`${moment} : la page répond`, repond === true)
  if (!repond) return false
  const affiche = await page.textContent('.resource.gold .value')
  ck(`${moment} : l'or reste à l'échelle du plafond`, attendu.test(affiche), affiche)
  ck(`${moment} : ni NaN ni undefined à l'écran`, !/NaN|undefined/.test(await page.evaluate(() => document.body.innerText)))
  const ecrit = await jusqua(page, async () => Number.isFinite((await save(page)).gold) && (await save(page)).gold > 1e300, { max: 20 })
  ck(`${moment} : l'or enregistré reste fini`, ecrit, String((await save(page)).gold))
  return true
}

const CAS = [
  ['une partie dont l or déborde à la première victoire', SAVE({
    gold: 0, buyMode: 'max', counts: { paysan: 1000, soldat: 0, chevalier: 0, champion: 0 },
    legendeCount: 1, pantheon: { opulence: 3900 },
  })],
  ['une partie déjà enregistrée après le débordement', SAVE({
    gold: null, goldTotal: null, buyMode: 'max', counts: { paysan: 0, soldat: 0, chevalier: 0, champion: 0 },
  })],
]

for (const [nom, partie] of CAS) {
  titre(nom)
  const { ctx, page, erreurs } = await charger(partie)
  if (await verifier(page, 'au chargement')) {
    await page.click('.unit:has-text("Paysan")')
    ck('recruter en MAX rend la main', (await borne(page.evaluate(() => true))) === true)
    const recharge = await borne(page.reload({ waitUntil: 'domcontentloaded' }).then(() => true))
    ck('le rechargement aboutit', recharge === true)
    if (recharge) await verifier(page, 'après rechargement', /e30[5-8]/)
    ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  }
  await borne(ctx.close())
}

await borne(nav.close())
bilan()
process.exit(0)
