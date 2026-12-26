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
  await page.clock.pauseAt(Date.now() + 2000)
}

async function frappe(page) {
  const avant = await page.locator('.pop.damage-pop').count()
  await page.click('.enemy-sprite', { force: true })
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
    frappeNiveau: 6, gold: 1e15, buyMode: 'max', counts: { paysan: 9 },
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

await navigateur.close()
bilan()
