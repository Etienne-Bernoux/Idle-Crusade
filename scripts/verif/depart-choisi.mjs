import { chromium, ouvrir, save, ck, titre, bilan, jusqua, SAVE } from './_socle.mjs'
import { TREE } from '../../src/lib/tree.js'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const CLICHES = process.argv[4] ?? process.env.CAPTURES ?? null
const VUES = [{ width: 375, height: 740 }, { width: 1280, height: 900 }]

const partie = (o = {}) => SAVE({
  gold: 0, counts: { paysan: 1, soldat: 0, chevalier: 0, champion: 0, paladin: 0 },
  currentZone: 12, zonesUnlocked: 12, zonesCleared: 11, wavesCleared: 400,
  deepestEver: 40, legendeDeepest: 14, legendeCount: 1, ...o,
})

const cliche = async (page, nom) => {
  if (!CLICHES) return
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${CLICHES}/${nom}.png` })
}
const zoneProposee = (page) => page.locator('.choix-zone').textContent().then(t => Number(t.replace(/\D/g, '')))
const tientDansLEcran = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth
  && [...document.querySelectorAll('.modal')].every(m => m.scrollWidth <= m.clientWidth))
const hauteurs = (page, selecteur) => page.locator(selecteur).evaluateAll(bs => Math.min(...bs.map(b => b.getBoundingClientRect().height)))
const pas = (page, nom) => page.getByRole('button', { name: nom, exact: true }).click()
const header = (page, nom) => page.locator('.header-btn', { hasText: nom }).click()
const onglet = (page, nom) => page.getByRole('tab', { name: nom, exact: true }).click()
const effectif = (s) => Object.values(s.counts).reduce((a, b) => a + b, 0)
const sauver = async (page) => {
  await page.evaluate(() => window.dispatchEvent(new Event('beforeunload')))
  return save(page)
}
const recruter = async (page) => {
  await page.locator('.buy-mode', { hasText: 'MAX' }).click()
  const unites = page.locator('.unit:not(.locked)')
  for (let i = (await unites.count()) - 1; i >= 0; i--) await unites.nth(i).click()
}
const fenetresFermees = (page) => jusqua(page, async () => (await page.locator('.modal').count()) === 0, { pas: 100 })

for (const vp of VUES) {
  titre(`${vp.width} : acheter le départ choisi`)
  const { ctx, page, erreurs } = await ouvrir(nav, partie({ legendePoints: 130 }), vp)
  await header(page, 'Légende')
  await onglet(page, 'Troupes')
  await page.locator('.depart-choisi').scrollIntoViewIfNeeded()
  await cliche(page, `carte-${vp.width}`)
  await page.locator('.depart-choisi .acheter').click()
  ck('confirmation avec deux boutons de 44 px', await hauteurs(page, '.depart-actions button') >= 44)
  await cliche(page, `carte-confirmation-${vp.width}`)
  await page.locator('.depart-choisi .annuler').click()
  ck('annuler ne dépense rien', (await save(page)).legendePoints === 130)
  await page.locator('.depart-choisi .acheter').click()
  await page.locator('.depart-choisi .confirmer').click()
  const achete = await save(page)
  ck('100 points dépensés, achat gardé', achete.departAchete === true && achete.legendePoints === 30, `${achete.legendePoints}`)
  ck('pas de débordement', await tientDansLEcran(page))

  titre(`${vp.width} : choisir sa zone en entrant dans la Légende`)
  await onglet(page, 'Entrer')
  await page.locator('.modal-btn.primary', { hasText: 'Entrer dans la Légende' }).click()
  await page.waitForSelector('.depart-legende')
  ck('zone 1 proposée par défaut', await zoneProposee(page) === 1)
  await pas(page, 'Avancer de 10 zones')
  await pas(page, 'Avancer de 1 zone')
  ck('pas de 10 puis de 1', await zoneProposee(page) === 12)
  await pas(page, 'Reculer de 10 zones')
  ck('recul de 10', await zoneProposee(page) === 2)
  await page.locator('.choix-max').click()
  ck('le maximum est le record moins 5', await zoneProposee(page) === 35)
  ck('boutons de 44 px au moins', await hauteurs(page, '.choix-pas button') >= 44)
  ck('pas de débordement', await tientDansLEcran(page))
  await cliche(page, `choix-legende-${vp.width}`)
  await page.keyboard.press('Escape')
  await page.waitForSelector('.depart-legende', { state: 'detached' })
  ck('Échap ferme le choix et garde l\'écran de la Légende', await page.locator('.ecran-legende').count() === 1)
  await page.locator('.modal-btn.primary', { hasText: 'Entrer dans la Légende' }).click()
  ck('le dernier choix est reproposé', await zoneProposee(page) === 35)
  await page.locator('.depart-legende .modal-btn.primary').click()
  const arrive = await save(page)
  ck('départ en zone 35, zones ouvertes', arrive.currentZone === 35 && arrive.zonesUnlocked === 35 && arrive.legendeCount === 2, `${arrive.currentZone}`)
  ck('or ou armée au départ', arrive.gold > 1e6 || effectif(arrive) > 100, `${arrive.gold} or`)
  ck('le record ne bouge pas', arrive.deepestEver === 40 && arrive.legendeDeepest === 0)
  await fenetresFermees(page)
  await recruter(page)
  const levee = await sauver(page)
  ck('une armée est levée avec l\'or versé', effectif(levee) > 100, `${effectif(levee)} recrues`)
  await page.waitForTimeout(3500)
  await cliche(page, `arrivee-${vp.width}`)
  await header(page, 'Légende')
  await onglet(page, 'Entrer')
  await page.waitForSelector('.boss-restants')
  ck('la phrase des 5 boss est dite', (await page.textContent('.boss-restants')).includes('boss pour que les zones sautées comptent'))
  await page.locator('.boss-restants').scrollIntoViewIfNeeded()
  await cliche(page, `attente-legende-${vp.width}`)
  await page.locator('.modal-btn.ghost', { hasText: 'Fermer' }).click()
  await fenetresFermees(page)
  ck('la Croisade de retour ne s\'annonce pas en tête', await page.locator('.header-btn', { hasText: 'Croisade' }).locator('.badge').count() === 0)
  await header(page, 'Croisade')
  ck('elle est pourtant ouverte', await page.locator('.modal-btn.primary', { hasText: 'Partir' }).count() === 1)
  await page.locator('.boss-restants').scrollIntoViewIfNeeded()
  await cliche(page, `retour-${vp.width}`)
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()

  titre(`${vp.width} : la Croisade, départ acquis`)
  const c = await ouvrir(nav, partie({ departAchete: true, departChoisi: 90 }), vp)
  await header(c.page, 'Croisade')
  ck('un choix trop profond est ramené au maximum', await zoneProposee(c.page) === 35)
  ck('plus d\'Avant-garde', await c.page.getByText('D\'où repartir ?').count() === 0)
  await c.page.locator('.choix-depart').scrollIntoViewIfNeeded()
  ck('pas de débordement', await tientDansLEcran(c.page))
  const partir = await c.page.locator('.modal-btn.primary', { hasText: 'Partir' }).boundingBox()
  ck('« Partir » reste à l\'écran', partir.y + partir.height <= vp.height)
  await cliche(c.page, `choix-croisade-${vp.width}`)
  await c.page.locator('.modal-btn.primary', { hasText: 'Partir' }).click()
  ck('départ en zone 35', (await save(c.page)).currentZone === 35)
  await fenetresFermees(c.page)
  await header(c.page, 'Croisade')
  ck('la Croisade attend 5 boss', (await c.page.textContent('.boss-restants')).includes('Bats encore 5 boss'))
  await cliche(c.page, `attente-croisade-${vp.width}`)
  ck('aucune erreur console', c.erreurs.length === 0, c.erreurs.slice(0, 2).join(' | '))
  await c.ctx.close()
}

titre('Sous un Serment, zone 1')
{
  const { ctx, page } = await ouvrir(nav, partie({ departAchete: true, departChoisi: 35, treeNodes: TREE.map(n => n.id) }), VUES[0])
  await header(page, 'Croisade')
  await page.locator('.section-serments summary').click()
  await page.locator('.section-serments button:not([disabled])').last().click()
  ck('le choix disparaît', await page.locator('.choix-depart').count() === 0)
  ck('une phrase le dit', (await page.textContent('.crusade-seul')).includes('Le départ choisi attendra'))
  await page.locator('.crusade-seul').scrollIntoViewIfNeeded()
  await cliche(page, 'serment-375')
  await page.locator('.modal-btn.primary', { hasText: 'Partir' }).click()
  const s = await save(page)
  ck('on repart de la zone 1', s.currentZone === 1 && s.serment !== null, `${s.currentZone}`)
  ck('le choix est gardé pour plus tard', s.departChoisi === 35)
  await ctx.close()
}

titre('Les zones sautées comptent au cinquième boss')
{
  const { ctx, page, erreurs } = await ouvrir(nav, partie({ departAchete: true, runDepart: 2, currentZone: 2, zonesUnlocked: 2, zonesCleared: 1, wavesCleared: 0, legendeDeepest: 0, deepestEver: 12, counts: { paysan: 1e6, soldat: 1e6, chevalier: 1e6, champion: 0, paladin: 0 } }), VUES[1])
  const releves = []
  await jusqua(page, async () => {
    const s = await sauver(page)
    releves.push([s.zonesCleared - 1, s.legendeDeepest])
    return s.zonesCleared - 1 >= 5
  }, { pas: 500, max: 600 })
  const avant = releves.filter(([battus]) => battus < 5)
  const apres = releves.filter(([battus]) => battus >= 5)
  ck('avant 5 boss, seules les zones vraiment battues comptent', avant.length > 0 && avant.every(([battus, profondeur]) => profondeur <= battus), JSON.stringify(avant.at(-1)))
  ck('au cinquième, la profondeur réelle compte', apres.length > 0 && apres[0][1] >= 6, JSON.stringify([apres[0], releves.at(-1), releves.length]))
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

for (const zone of [30, 75]) {
  for (const [nom, pantheon] of [['sans Panthéon', {}]]) {
    titre(`Arrivée en zone ${zone}, ${nom}`)
    const { ctx, page } = await ouvrir(nav, partie({ departAchete: true, departChoisi: zone, deepestEver: zone + 5, pantheon }), VUES[1])
    await header(page, 'Légende')
    await page.locator('.modal-btn.primary', { hasText: 'Entrer dans la Légende' }).click()
    await page.locator('.depart-legende .modal-btn.primary').click()
    const or = (await save(page)).gold
    await fenetresFermees(page)
    await recruter(page)
    await page.waitForTimeout(20000)
    const s = await sauver(page)
    ck('une armée est levée', effectif(s) > 100, `${or.toExponential(2)} or, ${JSON.stringify(s.counts)}, ${s.zonesCleared - (zone - 1)} zones en 20 s, vague ${s.wave}`)
    await cliche(page, `arrivee-zone-${zone}`)
    await ctx.close()
  }
}

await nav.close()
bilan()
