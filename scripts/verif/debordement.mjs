// Sonde : un or qui dépasse les flottants fige-t-il le jeu ?
//
// En mode MAX, un budget infini faisait boucler le rendu de la Caserne sans fin,
// et la partie enregistrée refigeait l'onglet à chaque rechargement.
import { chromium, SAVE, URL_JEU, save, jusqua, ck, titre, bilan } from './_socle.mjs'
import { parseImport } from '../../src/lib/save.js'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const REPONSE_MS = 5000

const borne = promesse => Promise.race([
  promesse.catch(() => null),
  new Promise(resolve => setTimeout(() => resolve(null), REPONSE_MS)),
])

async function charger(partie, ancre = '') {
  const ctx = await nav.newContext({ viewport: { width: 375, height: 812 } })
  await ctx.addInitScript(([valeur]) => {
    if (sessionStorage.getItem('posee')) return
    localStorage.setItem('croisade.save', valeur)
    sessionStorage.setItem('posee', '1')
  }, [JSON.stringify(partie)])
  const page = await ctx.newPage()
  const erreurs = []
  page.on('pageerror', e => erreurs.push(String(e)))
  await page.goto(URL_JEU + ancre, { waitUntil: 'domcontentloaded' })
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

titre('la page de secours, sur une partie qui fige l ancien jeu')
{
  const { ctx, page, erreurs } = await charger(CAS[1][1], '#secours')
  const ouverte = await borne(page.waitForSelector('.secours', { timeout: REPONSE_MS }).then(() => page.evaluate(() => true)))
  ck('elle s ouvre', ouverte === true)
  if (ouverte) {
    await page.waitForTimeout(2500)
    ck('le jeu n est pas lancé', await page.locator('.game').count() === 0)
    ck('aucun débordement horizontal', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('.secours').scrollWidth <= document.querySelector('.secours').clientWidth))
    const code = await page.inputValue('[data-partie="1"] textarea')
    const lu = parseImport(code)
    ck('elle donne un code que le jeu accepte', lu.ok && lu.data.buyMode === 'max', code.slice(0, 20))
    ck('les parties vides sont dites vides', await page.locator('.partie:has-text("Aucune sauvegarde")').count() === 2)
    await page.click('[data-partie="1"] button:has-text("×1")')
    ck('l achat enregistré passe à ×1', (await save(page)).buyMode === 'x1')
    await page.click('a:has-text("Retourner au jeu")')
    ck('le lien relance le jeu', await borne(page.waitForSelector('.game').then(() => true)) === true)
    await page.evaluate(() => { location.hash = '#secours' })
    ck('l adresse tapée pendant le jeu ouvre la page', await borne(page.waitForSelector('.secours').then(() => true)) === true)
    ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  }
  await borne(ctx.close())
}

await borne(nav.close())
bilan()
process.exit(0)
