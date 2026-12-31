import { chromium, ck, titre, bilan, SAVE, ouvrir, save, jusqua, URL_JEU } from './_socle.mjs'

const CAPTURES = process.argv[4] ?? null
const VUES = [{ width: 375, height: 812, hasTouch: true, isMobile: true }, { width: 1280, height: 900 }]
const nav = await chromium.launch({ channel: 'chrome', headless: true })

const AUCUNE_TROUPE = { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }
const partie = (o = {}) => SAVE({
  currentZone: 14, zonesUnlocked: 14, zonesCleared: 13, deepestEver: 20, wavesCleared: 200,
  legendeDeepest: 14, legendeCount: 1, counts: AUCUNE_TROUPE, ...o,
})
const armee = { paysan: 40, soldat: 30, chevalier: 20, champion: 10, paladin: 5 }
const dragon = (niveau, o = {}) => partie({ dragonAchete: true, dragonNiveau: niveau, ...o })

const cliche = async (page, nom, vue) => {
  if (CAPTURES) await page.locator('.combat').screenshot({ path: `${CAPTURES}/${nom}-${vue.width}.png` })
}
const deborde = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
const etat = async (page) => {
  await page.evaluate(() => window.dispatchEvent(new Event('beforeunload')))
  return save(page)
}
const ouvrirTroupes = async (page) => {
  await page.locator('.header-btn', { hasText: 'Légende' }).click()
  await page.getByRole('tab', { name: 'Troupes', exact: true }).click()
}
const couverts = (page) => page.evaluate(() => {
  const bete = document.querySelector('.combat .dragon').getBoundingClientRect()
  const touche = (b) => b.width && b.height && bete.left < b.right && b.left < bete.right && bete.top < b.bottom && b.top < bete.bottom
  return ['.enemy-sprite .foe-look', '.enemy-name', '.hp-bar', '.zone-progress', '.quests', '.header-btn', '.actives button', '.telegraph', '.dps-readout']
    .filter(sel => [...document.querySelectorAll(sel)].some(e => touche(e.getBoundingClientRect())))
})
const masque = (page) => page.evaluate(() => {
  const bete = document.querySelector('.combat .dragon')
  const b = bete.getBoundingClientRect()
  const style = document.createElement('style')
  style.textContent = '* { pointer-events: auto !important }'
  document.head.append(style)
  const dessus = new Set()
  for (const [x, y] of [[0.5, 0.5], [0.15, 0.15], [0.85, 0.15], [0.15, 0.85], [0.85, 0.85]]) {
    for (const e of document.elementsFromPoint(b.left + b.width * x, b.top + b.height * y)) {
      if (bete.contains(e)) break
      const gene = e.closest('.standard, .standard-geste, .army, .serment, .quests')
      if (gene) dessus.add(gene.classList[0])
    }
  }
  style.remove()
  return [...dessus]
})
const dansLaZone = (page) => page.evaluate(() => {
  const b = document.querySelector('.combat .dragon').getBoundingClientRect()
  const zone = document.querySelector('.combat').getBoundingClientRect()
  return b.left >= zone.left && b.right <= zone.right && b.top >= zone.top && b.bottom <= zone.bottom
})

for (const vue of VUES) {
  titre(`1. ${vue.width} : verrouillé, débloqué, nourri`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, partie({ legendePoints: 130, gold: 5000000 }), vue)
    const ligne = page.locator('.unit-dragon')
    ck('la ligne est là, verrouillée', (await ligne.getAttribute('class')).includes('locked'))
    ck('elle dit comment l\'ouvrir', (await ligne.textContent()).includes('Se débloque à l\'écran Légende : 100 points'))
    ck('aucun Dragon au combat', (await page.locator('.combat .dragon').count()) === 0)
    await ouvrirTroupes(page)
    const bouton = page.locator('.achat.dragon .acheter')
    await bouton.scrollIntoViewIfNeeded()
    ck('la cible d\'achat fait au moins 44 px', (await bouton.boundingBox()).height >= 44)
    ck('pas de débordement sur la carte', (await deborde(page)) <= 0)
    await bouton.click()
    ck('rien n\'est dépensé avant de confirmer', (await etat(page)).legendePoints === 130)
    await page.locator('.achat.dragon .confirmer').click()
    ck('débloqué et 100 points dépensés', await jusqua(page, async () => {
      const s = await save(page)
      return s.dragonAchete === true && s.legendePoints === 30
    }))
    await page.locator('.modal-btn', { hasText: 'Fermer' }).click()
    ck('la ligne est ouverte', !(await ligne.getAttribute('class')).includes('locked'))
    const avant = (await etat(page)).gold
    await ligne.scrollIntoViewIfNeeded()
    await ligne.click()
    ck('nourrir coûte 1 000 000 d\'or', await jusqua(page, async () => {
      const s = await etat(page)
      return s.dragonNiveau === 1 && avant - s.gold >= 999000
    }))
    ck('la scène de naissance passe', await jusqua(page, async () => (await page.locator('.evolution[data-troop="dragon"]').count()) === 1))
    ck('le Dragon vole au combat', (await page.locator('.combat .dragon[data-taille="dragonnet"]').count()) === 1)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  for (const [niveau, taille, nom] of [[9, 'drake', 'Drake'], [24, 'grand', 'Grand dragon']]) {
    titre(`2. ${vue.width} : il grandit au niveau ${niveau + 1}`)
    const { ctx, page, erreurs } = await ouvrir(nav, dragon(niveau, { gold: 1e9 }), vue)
    await page.locator('.unit-dragon').scrollIntoViewIfNeeded()
    await page.locator('.unit-dragon').click()
    ck(`la scène annonce ${nom}`, await jusqua(page, async () => (await page.locator('.evolution-nom', { hasText: nom }).count()) === 1, { pas: 100 }))
    ck('pas d\'étoile de rang dans la scène', (await page.locator('.evolution svg').count()) === 0)
    ck('le Dragon a changé de forme', (await page.locator(`.combat .dragon[data-taille="${taille}"]`).count()) === 1)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  for (const [niveau, taille] of [[1, 'dragonnet'], [10, 'drake'], [25, 'grand']]) {
    titre(`3. ${vue.width} : ${taille} au combat, avec l'armée`)
    const { ctx, page, erreurs } = await ouvrir(nav, dragon(niveau, { counts: armee }), vue)
    await page.locator('.combat').scrollIntoViewIfNeeded()
    ck('il reste dans la zone de combat', await dansLaZone(page))
    const caches = await couverts(page)
    ck('il ne couvre ni l\'ennemi, ni sa vie, ni un bouton', caches.length === 0, caches.join(', '))
    ck('il ne prend aucun tap', await page.evaluate(() => getComputedStyle(document.querySelector('.combat .dragon')).pointerEvents === 'none'))
    ck('pas de débordement horizontal', (await deborde(page)) <= 0)
    await cliche(page, `taille-${taille}`, vue)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }

  titre(`4. ${vue.width} : le souffle et la brûlure`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, dragon(25), vue)
    await page.locator('.combat').scrollIntoViewIfNeeded()
    ck('pas de flammes au départ', (await page.locator('.brulure').count()) === 0)
    ck('le jet de feu part', await jusqua(page, async () => (await page.locator('.dragon.breathing .jet').count()) === 1, { pas: 80, max: 200 }))
    await page.waitForTimeout(200)
    await cliche(page, 'souffle', vue)
    ck('l\'ennemi porte les flammes', await jusqua(page, async () => (await page.locator('.brulure').count()) === 1, { pas: 100 }))
    ck('la brûlure affiche ses dégâts', await jusqua(page, async () => (await page.locator('.brulure-pop').count()) > 0, { pas: 100 }))
    await cliche(page, 'brulure', vue)
    const chute = async () => {
      const avant = (await etat(page)).enemyHp
      await page.waitForTimeout(1600)
      return avant - (await etat(page)).enemyHp
    }
    const enFeu = await chute()
    ck('les flammes s\'éteignent', await jusqua(page, async () => (await page.locator('.brulure').count()) === 0, { pas: 100 }))
    const eteint = await chute()
    ck('la vie tombe plus vite pendant la brûlure', enFeu > eteint * 1.5, `${enFeu} en feu, ${eteint} ensuite`)
    const sprite = page.locator('button.enemy-sprite')
    const pv = (await etat(page)).enemyHp
    await sprite.click({ force: true })
    ck('le tap atteint toujours l\'ennemi', await jusqua(page, async () => (await etat(page)).enemyHp < pv, { pas: 50 }))
    const pouvoir = page.locator('.actives button:not([disabled])').first()
    const lances = (await etat(page)).activesCast
    await pouvoir.click()
    ck('les pouvoirs restent tapables', await jusqua(page, async () => (await etat(page)).activesCast === lances + 1, { pas: 100 }))
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }
}

const SCEAUX = { pelerin: 13, mains: 15, solde: 19 }
const GRANDE = { paysan: 12000, soldat: 1500, chevalier: 900, champion: 300, paladin: 90 }
for (const vue of [...VUES, { width: 768, height: 900 }, { width: 1100, height: 900 }]) {
  for (const [etat, o] of [['serment', { serment: { id: 'mains', cible: 16 } }], ['oiseau', { oiseauGarde: 'corbeau' }]]) {
    titre(`4bis. ${vue.width} : visible sous ${etat}, avec trois Sceaux`)
    for (const [niveau, taille] of [[1, 'dragonnet'], [10, 'drake'], [25, 'grand']]) {
      const { ctx, page, erreurs } = await ouvrir(nav, dragon(niveau, { counts: GRANDE, sceaux: SCEAUX, autoRecruitOn: false, ...o }), vue)
      await page.locator('.combat').scrollIntoViewIfNeeded()
      await page.waitForTimeout(1200)
      const dessus = await masque(page)
      ck(`${taille} : rien ne passe devant lui`, dessus.length === 0, dessus.join(', '))
      ck(`${taille} : il reste dans la zone de combat`, await dansLaZone(page))
      if (VUES.includes(vue)) await cliche(page, `${etat}-${taille}`, vue)
      ck(`${taille} : aucune erreur console`, erreurs.length === 0, erreurs[0] ?? '')
      await ctx.close()
    }
  }
}

titre('5. la Croisade le remet à zéro, le déblocage reste, un rechargement aussi')
{
  const ctx = await nav.newContext({ viewport: { width: 1280, height: 900 } })
  await ctx.addInitScript(([k, v]) => {
    if (sessionStorage.getItem('semee')) return
    sessionStorage.setItem('semee', '1')
    localStorage.setItem(k, v)
  }, ['croisade.save', JSON.stringify(dragon(12, { wavesCleared: 400, gold: 1000 }))])
  const page = await ctx.newPage()
  const erreurs = []
  page.on('pageerror', e => erreurs.push(String(e)))
  await page.goto(URL_JEU, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.combat .dragon')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.combat .dragon[data-taille="drake"]')
  ck('le niveau 12 survit au rechargement', (await etat(page)).dragonNiveau === 12)
  await page.locator('.header-btn', { hasText: 'Croisade' }).click()
  await page.locator('.modal-btn.primary', { hasText: 'Croisade' }).click()
  ck('la Croisade le remet à zéro', await jusqua(page, async () => (await etat(page)).dragonNiveau === 0))
  ck('le déblocage est gardé', (await etat(page)).dragonAchete === true)
  ck('plus de Dragon au combat', (await page.locator('.combat .dragon').count()) === 0)
  ck('la ligne reste ouverte', !(await page.locator('.unit-dragon').getAttribute('class')).includes('locked'))
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.unit-dragon')
  ck('toujours débloqué après rechargement', !(await page.locator('.unit-dragon').getAttribute('class')).includes('locked'))
  ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
  await ctx.close()
}

await nav.close()
bilan()
