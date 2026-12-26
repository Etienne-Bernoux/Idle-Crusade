// Les succès : un bonus compte à l'instant où il est accordé, sans rechargement.
// La mesure porte sur les dégâts réellement infligés à l'ennemi, pas sur un
// libellé, et se compare à ce que la même partie frappe après rechargement.
//
//   node scripts/verif/succes.mjs [port] [chemin playwright]

import { chromium, URL_JEU, ck, titre, bilan, SAVE } from './_socle.mjs'

const navigateur = await chromium.launch()

async function ouvrirFige(save, viewport = { width: 1280, height: 900 }) {
  const ctx = await navigateur.newContext({ viewport })
  await ctx.addInitScript(s => {
    Math.random = () => 0.99
    if (sessionStorage.getItem('semee')) return
    sessionStorage.setItem('semee', '1')
    localStorage.setItem('croisade.save', s)
  }, JSON.stringify(save))
  const page = await ctx.newPage()
  const erreurs = []
  page.on('pageerror', e => erreurs.push(String(e)))
  await page.clock.install()
  await charger(page, () => page.goto(URL_JEU))
  return { ctx, page, erreurs }
}

async function charger(page, aller) {
  await aller()
  await page.waitForSelector('.game')
  await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 2000)
}

async function frappe(page) {
  const attente = await page.evaluate(() => {
    const phase = document.querySelector('.tambour .anneau').getAnimations()[0].startTime
    return 4000 + (800 - ((performance.now() - phase - 400) % 800 + 800) % 800)
  })
  await page.clock.runFor(Math.round(attente))
  const avant = await page.locator('.pop.damage-pop').count()
  await page.click('.enemy-sprite', { force: true })
  const verdict = await page.getAttribute('.tambour', 'data-verdict')
  if (verdict !== 'rate') throw new Error(`clic attendu a contretemps, juge ${verdict}`)
  const texte = await page.locator('.pop.damage-pop').nth(avant).textContent()
  return Number(texte.replace(/[^\d]/g, ''))
}

async function fenetre(page) {
  await page.click('.header-btn:has-text("Succès")')
  const texte = await page.locator('.modal').textContent()
  await page.click('.modal .modal-btn:has-text("Fermer")')
  return texte.replace(/\s+/g, ' ')
}

titre('1. Une partie créditée à l’ouverture frappe avec son bonus, sans rechargement')
{
  const { ctx, page, erreurs } = await ouvrirFige(SAVE({
    frappeNiveau: 6, counts: { paysan: 0 }, wavesTotal: 1e6, bossKills: 1e5, critCount: 1e6,
    activesCast: 1e5, forgeCount: 1e5, fuseCount: 1e5, goldTotal: 1e15, prestigeCount: 500,
  }))
  const tout = await fenetre(page)
  const sur = await frappe(page)
  await charger(page, () => page.reload())
  const apres = await frappe(page)
  ck('le bonus est annoncé dès l’ouverture', !tout.includes('Aucun bonus') && /×\d+,\d+/.test(tout))
  ck('le clic inflige autant avant qu’après rechargement', sur === apres && sur > 61, `${sur} puis ${apres}`)
  ck('aucune erreur', erreurs.length === 0, erreurs[0])
  await ctx.close()
}

titre('2. Un succès gagné en jouant majore les dégâts sur-le-champ')
{
  const { ctx, page, erreurs } = await ouvrirFige(SAVE({
    frappeNiveau: 60, gold: 1e15, counts: { paysan: 9 }, currentZone: 30, zonesUnlocked: 30, deepestEver: 30,
  }))
  const avant = await frappe(page)
  await page.click('.unit:has-text("Paysan")')
  const sur = await frappe(page)
  const tout = await fenetre(page)
  await charger(page, () => page.reload())
  const apres = await frappe(page)
  ck('la fenêtre Succès dit le bonus sans rechargement', !tout.includes('Aucun bonus') && /×\d+,\d+/.test(tout))
  ck('le clic inflige plus dès l’achat', sur > avant, `${avant} puis ${sur}`)
  ck('le clic inflige autant avant qu’après rechargement', sur === apres, `${sur} puis ${apres}`)
  ck('aucune erreur', erreurs.length === 0, erreurs[0])
  await ctx.close()
}

titre('3. La fenêtre range les succès par famille, lisible à 375 px')
{
  const { ctx, page, erreurs } = await ouvrirFige(SAVE({ counts: { paysan: 30 } }), { width: 375, height: 740 })
  await page.click('.header-btn:has-text("Succès")')
  const vue = await page.evaluate(() => {
    const cartes = [...document.querySelectorAll('.achievement')]
    const paysans = cartes.find(c => c.querySelector('.achievement-title')?.textContent.includes('Paysans'))
    const grille = document.querySelector('.achievement-grid')
    return {
      cartes: cartes.length,
      paysans: paysans?.textContent.replace(/\s+/g, ' ').trim() ?? '',
      barre: paysans?.querySelector('.achievement-bar span')?.style.width ?? '',
      deborde: document.documentElement.scrollWidth > innerWidth || grille.scrollWidth > grille.clientWidth + 1,
      obtenusVisibles: [...document.querySelectorAll('.achievement-grid li')].filter(li => li.checkVisibility()).length,
      total: document.querySelector('.modal-title').textContent.trim(),
      bonus: document.querySelector('.achievement-bonus').textContent.replace(/\s+/g, ' ').trim(),
    }
  })
  ck('une carte par famille et par exploit, pas une par succès', vue.cartes > 0 && vue.cartes < 40, `${vue.cartes}`)
  ck('la famille montre le prochain palier et x/y', /2 \/ 8 obtenus/.test(vue.paysans) && /30 \/ 50/.test(vue.paysans), vue.paysans)
  ck('la barre suit la progression', vue.barre === '60%', vue.barre)
  ck('les succès obtenus sont repliés', vue.obtenusVisibles === 0, `${vue.obtenusVisibles}`)
  ck('le total est en tête', /\d+ \/ 207$/.test(vue.total), vue.total)
  ck('le bonus dit ce qu il multiplie', vue.bonus.includes('Dégâts des troupes et de la Frappe ×'), vue.bonus)
  ck('rien ne déborde', !vue.deborde)
  ck('aucune erreur', erreurs.length === 0, erreurs[0])
  await ctx.close()
}

await navigateur.close()
bilan()
