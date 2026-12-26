import { chromium, ck, titre, bilan, jusqua, SAVE, URL_JEU } from './_socle.mjs'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const lire = (page, cle) => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), cle)
const zoneAffichee = async (page) => ((await page.textContent('.zone-name')) ?? '').trim()

async function reglages(page) {
  await jusqua(page, async () => (await page.locator('.modal').count()) === 0)
  await page.click('.header-btn:has-text("Réglages"), .header-btn:has-text("⚙")')
  await page.waitForSelector('.partie')
}

for (const vp of [{ width: 1280, height: 900 }, { width: 375, height: 740 }]) {
  titre(`${vp.width} : trois parties séparées`)
  const ctx = await nav.newContext({ viewport: vp })
  const page = await ctx.newPage()
  const erreurs = []
  page.on('pageerror', e => erreurs.push(String(e)))
  await ctx.addInitScript(s => {
    if (sessionStorage.getItem('semee')) return
    sessionStorage.setItem('semee', '1')
    localStorage.setItem('croisade.save', s)
  }, JSON.stringify(SAVE({
    currentZone: 7, zonesUnlocked: 7, zonesCleared: 6, deepestEver: 7, gold: 12345, prestigeCount: 2,
  })))
  await page.goto(URL_JEU, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.game')
  const nomZone7 = await zoneAffichee(page)

  await reglages(page)
  ck('trois emplacements', (await page.locator('.partie').count()) === 3)
  ck('la partie 1 est en cours', ((await page.textContent('.partie.active')) ?? '').includes('Partie 1'))
  ck('la partie 1 annonce la zone 7', ((await page.textContent('.partie.active')) ?? '').includes('Zone 7'))
  ck('les parties 2 et 3 sont neuves', (await page.locator('.partie:has-text("Nouvelle partie")').count()) === 2)
  const petits = await page.evaluate(() => [...document.querySelectorAll('.partie')].filter(b => b.getBoundingClientRect().height < 44).length)
  ck('les trois sont tapables', petits === 0)
  ck('pas de débordement', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/parties-${vp.width}.png` })

  await Promise.all([page.waitForNavigation(), page.click('.partie:has-text("Partie 2")')])
  await page.waitForSelector('.game')
  ck('la partie 2 démarre en zone 1', await jusqua(page, async () => (await zoneAffichee(page)) !== nomZone7))
  ck('l emplacement actif est le 2', (await page.evaluate(() => localStorage.getItem('croisade.slot'))) === '2')
  const un = await lire(page, 'croisade.save')
  ck('la partie 1 est intacte', un?.currentZone === 7 && un?.gold >= 12345, `zone ${un?.currentZone}, or ${un?.gold}`)

  await reglages(page)
  ck('la partie 2 est en cours', ((await page.textContent('.partie.active')) ?? '').includes('Partie 2'))
  ck('la partie 1 reste décrite en zone 7', ((await page.textContent('.partie:has-text("Partie 1")')) ?? '').includes('Zone 7'))
  const deux = await lire(page, 'croisade.save.2')
  ck('la partie 2 a sa propre sauvegarde en zone 1', deux?.currentZone === 1, `zone ${deux?.currentZone}`)

  await Promise.all([page.waitForNavigation(), page.click('.partie:has-text("Partie 1")')])
  await page.waitForSelector('.game')
  ck('retour en partie 1 : zone 7', await jusqua(page, async () => (await zoneAffichee(page)) === nomZone7))
  const deuxApres = await lire(page, 'croisade.save.2')
  ck('la partie 2 n a pas reçu la partie 1', deuxApres?.currentZone === 1, `zone ${deuxApres?.currentZone}`)

  await reglages(page)
  const resume = page.locator('.partie:has-text("Partie 1") .partie-resume')
  ck('le résumé dit ses nombres en mots', /^Zone 7 · 2 Croisades · \d+ succès$/.test(((await resume.textContent()) ?? '').trim()), await resume.textContent())
  const lignes = await page.evaluate(() => [...document.querySelectorAll('.partie-resume')]
    .map(e => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight))))
  ck('chaque résumé tient sur deux lignes au plus', lignes.every(n => n <= 2), lignes.join(' '))

  await page.click('.partie-effacer[aria-label="Effacer la partie 2"]')
  ck('la confirmation nomme la partie', ((await page.textContent('.partie-confirmation')) ?? '').includes('Effacer la partie 2 ?'))
  await page.click('.partie-confirmation button:has-text("Garder")')
  ck('renoncer ne perd rien', (await lire(page, 'croisade.save.2'))?.currentZone === 1)
  await page.click('.partie-effacer[aria-label="Effacer la partie 2"]')
  await page.click('.partie-confirmation button:has-text("Effacer la partie 2")')
  ck('la partie 2 est effacée', (await lire(page, 'croisade.save.2')) === null)
  ck('la partie 1 est toujours là', (await lire(page, 'croisade.save'))?.currentZone === 7)
  ck('la carte 2 redevient neuve', ((await page.textContent('.partie:has-text("Partie 2")')) ?? '').includes('Nouvelle partie'))

  await page.click('.partie-effacer[aria-label="Effacer la partie 1"]')
  await Promise.all([page.waitForNavigation(), page.click('.partie-confirmation button:has-text("Effacer la partie 1")')])
  await page.waitForSelector('.game')
  await page.waitForTimeout(500)
  const neuve = await lire(page, 'croisade.save')
  ck('effacer la partie en cours la fait repartir de zéro', (await zoneAffichee(page)) !== nomZone7
    && (neuve === null || (neuve.currentZone === 1 && neuve.gold < 12345)), `zone ${neuve?.currentZone}, or ${neuve?.gold}`)
  ck('aucune erreur', erreurs.length === 0, erreurs[0] ?? '')
  await ctx.close()
}

await nav.close()
bilan()
