import { chromium, URL_JEU, ck, titre, bilan, SAVE, ouvrir, save, jusqua } from './_socle.mjs'

const CLICHES = process.argv[4] ?? null
const TEL = { width: 375, height: 812, hasTouch: true, isMobile: true }
const BUREAU = { width: 1280, height: 900 }
const VUES = { '375': TEL, '1280': BUREAU }

const partie = (o = {}) => SAVE({
  currentZone: 14, zonesUnlocked: 14, zonesCleared: 13, deepestEver: 14, legendeDeepest: 14, legendeCount: 1,
  counts: { paysan: 1, soldat: 1, chevalier: 1, champion: 1, paladin: 1 }, ...o,
})

const cliche = async (page, nom, o = {}) => { if (CLICHES) await page.screenshot({ path: `${CLICHES}/${nom}.png`, ...o }) }
const vague = (page) => page.getByText(/Vague \d+ \//).first().textContent().then(t => Number(t.match(/\d+/)[0]))
const costumes = (page) => page.evaluate(() => [...new Set([...document.querySelectorAll('img')]
  .filter(i => !i.closest('.modal') && !i.closest('.scene'))
  .map(i => i.src.match(/(\w+)_legende/)?.[1]).filter(Boolean))].sort())

const navigateur = await chromium.launch({ channel: 'chrome', headless: true })

for (const [largeur, vue] of Object.entries(VUES)) {
  titre(`Écran de la Légende (${largeur} px)`)
  const { ctx, page, erreurs } = await ouvrir(navigateur, partie({ legendePoints: 250 }), vue)
  await page.locator('.header-btn', { hasText: 'Légende' }).click()
  await page.waitForSelector('.troupes-legende')
  await jusqua(page, () => page.evaluate(() => [...document.querySelectorAll('.troupe img')].every(i => i.complete && i.naturalWidth > 0)), { pas: 100 })
  const mesure = await page.evaluate(() => {
    const boutons = [...document.querySelectorAll('.troupe-bouton')].map(b => b.getBoundingClientRect().height)
    const modale = document.querySelector('.troupes-legende').closest('.modal')
    return {
      lignes: boutons.length, min: Math.min(...boutons),
      deborde: document.documentElement.scrollWidth > innerWidth || modale.scrollWidth > modale.clientWidth,
      images: [...document.querySelectorAll('.troupe img')].every(i => i.naturalWidth > 0),
    }
  })
  ck('cinq troupes listées, images chargées', mesure.lignes === 5 && mesure.images)
  ck('aucun débordement horizontal', !mesure.deborde)
  ck('boutons de 44 px au moins', mesure.min >= 44, `${mesure.min}`)
  await page.locator('.troupes-legende').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  await cliche(page, `legende-section-${largeur}`)
  await page.locator('.troupe[data-legende="charge"]').scrollIntoViewIfNeeded()
  await cliche(page, `legende-section-suite-${largeur}`)
  await page.locator('.troupe[data-legende="jacquerie"] button').click()
  await page.waitForSelector('.modal.deblocage')
  await page.waitForTimeout(400)
  await cliche(page, `legende-confirmation-${largeur}`)
  await page.locator('.modal.deblocage .ghost').click()
  await page.waitForSelector('.modal.deblocage', { state: 'detached' })
  ck('annuler ne dépense rien', (await save(page)).legendePoints === 250)
  for (const id of ['jacquerie', 'charge']) {
    await page.locator(`.troupe[data-legende="${id}"] button`).click()
    await page.locator('.modal.deblocage .primary').click()
    await page.waitForSelector('.modal.deblocage', { state: 'detached' })
  }
  const apres = await save(page)
  ck('deux achats enregistrés aussitôt', apres.legendePoints === 50 && apres.legendTroops.join() === 'jacquerie,charge', `${apres.legendePoints} ${apres.legendTroops}`)
  await cliche(page, `legende-achetee-${largeur}`)
  ck('aucune erreur', erreurs.length === 0, erreurs[0])
  await ctx.close()

  titre(`Costumes dans l'armée (${largeur} px)`)
  const armee = await ouvrir(navigateur, partie({ legendTroops: ['jacquerie', 'lances', 'charge', 'geant', 'jugement'] }), vue)
  await jusqua(armee.page, async () => (await costumes(armee.page)).length === 5)
  const vus = await costumes(armee.page)
  ck('les cinq costumes paraissent hors de la Légende', vus.length === 5, vus.join(' '))
  await armee.page.waitForTimeout(2500)
  await cliche(armee.page, `armee-${largeur}`, { fullPage: true })
  await armee.ctx.close()

  for (const [id, scene, depart, nom] of [['jacquerie', 'jacquerie', 5, 'la Jacquerie'], ['charge', 'charge', 1, 'la Grande Charge']]) {
    titre(`Scène de ${nom} (${largeur} px)`)
    const jeu = await ouvrir(navigateur, partie({ legendTroops: [id], wave: depart }), vue)
    const parue = await jusqua(jeu.page, async () => (await jeu.page.locator(`.scene.${scene}`).count()) > 0, { pas: 50, max: 80 })
    await jeu.page.waitForTimeout(650)
    await cliche(jeu.page, `scene-${scene}-${largeur}`)
    const touche = await jeu.page.evaluate(() => {
      const boutons = [...document.querySelectorAll('.game button')].filter(b => {
        const r = b.getBoundingClientRect()
        return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && !b.disabled
      })
      return boutons.length > 0 && boutons.every(b => {
        const r = b.getBoundingClientRect()
        return !document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('.scene')
      })
    })
    ck('la scène paraît', parue)
    ck('la scène laisse passer le doigt', touche)
    ck('la vague avance', await vague(jeu.page) === 6, `${await vague(jeu.page)}`)
    ck('la scène se retire', await jusqua(jeu.page, async () => (await jeu.page.locator('.scene').count()) === 0))
    await jeu.page.waitForTimeout(1700)
    ck('une seule fois : la vague suivante résiste', await vague(jeu.page) === 6)
    ck('aucune erreur', jeu.erreurs.length === 0, jeu.erreurs[0])
    await jeu.ctx.close()
  }
}

titre('Rattrapage : la règle s\'applique sans scène')
for (const [id, depart] of [['jacquerie', 5], ['charge', 1]]) {
  const ctx = await navigateur.newContext({ viewport: BUREAU })
  await ctx.addInitScript(([s]) => {
    localStorage.setItem('croisade.save', s)
    const maintenant = performance.now.bind(performance)
    window.__saut = 0
    window.__scenes = 0
    performance.now = () => maintenant() + window.__saut
    new MutationObserver(() => { if (document.querySelector('.scene')) window.__scenes++ })
      .observe(document, { childList: true, subtree: true })
  }, [JSON.stringify(partie({ legendTroops: [id], wave: depart }))])
  const page = await ctx.newPage()
  await page.goto(URL_JEU, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.game')
  await page.evaluate(() => { window.__saut = 8000 })
  const avance = await jusqua(page, async () => await vague(page) === 6, { pas: 100, max: 30 })
  ck(`${id} : la vague 6 est atteinte`, avance, `${await vague(page)}`)
  ck(`${id} : aucune scène`, await page.evaluate(() => window.__scenes) === 0)
  await ctx.close()
}

titre('Sans amélioration, la vague résiste')
for (const depart of [1, 5]) {
  const { ctx, page } = await ouvrir(navigateur, partie({ wave: depart }))
  await page.waitForTimeout(2500)
  ck(`vague ${depart} inchangée`, await vague(page) === depart)
  await ctx.close()
}

await navigateur.close()
bilan()
