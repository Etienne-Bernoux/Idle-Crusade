import { chromium, ouvrir, ck, titre, bilan, jusqua, SAVE, viser } from './_socle.mjs'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const VUES = [{ width: 1280, height: 900 }, { width: 375, height: 740 }]
const PERSONNE = { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }
const ARMEE = { paysan: 40, soldat: 30, chevalier: 20, champion: 5, paladin: 0 }
const partie = (record, o = {}) => SAVE({
  gold: 0, currentZone: Math.max(4, record), zonesUnlocked: Math.max(4, record), deepestEver: record, legendeDeepest: record,
  wave: 99, counts: PERSONNE, ...o,
})
const capture = async (page, nom) => {
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/rythme-${nom}.png` })
}
const vie = async (page) => Number((await page.textContent('.hp-label > span:last-child > span')).replace(/\s/g, ''))
const cadence = async (page) => Number(await page.getAttribute('.tambour', 'data-points'))
const verdict = (page) => page.getAttribute('.tambour', 'data-verdict')
const centrer = async (page, dy = 0) => {
  const b = await page.locator('.enemy-sprite').boundingBox()
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 + dy)
}
const posee = (page, cible) => page.waitForFunction(c => {
  let vue = 1
  for (let e = document.querySelector(c); e; e = e.parentElement) vue *= Number(getComputedStyle(e).opacity)
  return document.querySelector(c) && vue > 0.95
}, cible)
const cliquer = async (page) => { await page.mouse.down(); await page.mouse.up() }
const tenir = async (page, fois, ecart = 0) => {
  for (let i = 0; i < fois; i++) { await viser(page, ecart); await cliquer(page) }
}
const espionner = (page) => page.evaluate(() => {
  window.vus = []
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
    if (n.classList?.contains('pop')) window.vus.push([n.className, n.textContent.trim()])
  }))).observe(document.querySelector('.enemy-stage'), { childList: true })
})
const envols = (page, genre) => page.evaluate(g => window.vus.filter(([c]) => c.includes(`${g}-pop`)).map(([, t]) => t), genre)
const chiffre = (texte) => Number(texte.replace(/\D/g, ''))
const mediane = (valeurs) => [...valeurs].sort((a, b) => a - b)[Math.floor(valeurs.length / 2)]

for (const vue of VUES) {
  titre(`1. ${vue.width} px : le battement se voit et ne cache rien`)
  const { ctx, page, erreurs } = await ouvrir(nav, partie(13, { wave: 3, counts: ARMEE }), vue)
  const tailles = await page.evaluate(() => new Promise(resolve => {
    const lues = []
    const debut = performance.now()
    const lire = () => {
      lues.push(document.querySelector('.tambour .anneau').getBoundingClientRect().width)
      if (performance.now() - debut < 900) requestAnimationFrame(lire)
      else resolve([Math.min(...lues), Math.max(...lues)])
    }
    lire()
  }))
  ck('un anneau se referme sur l ennemi', tailles[1] / tailles[0] > 1.3, tailles.map(Math.round).join(' → '))
  const gene = await page.evaluate(() => {
    const cible = [...document.querySelectorAll('.tambour .fond')].map(a => a.getBoundingClientRect())
    return ['.enemy-name', '.hp-bar', '.hp-label', '.zone-name', '.active-btn', '.header-btn'].filter(sel =>
      [...document.querySelectorAll(sel)].some(e => {
        const r = e.getBoundingClientRect()
        return cible.some(c => r.left < c.right && r.right > c.left && r.top < c.bottom - 1 && r.bottom > c.top + 1)
      }))
  })
  ck('la cible ne mord ni sur le nom, ni sur les PV, ni sur les boutons', gene.length === 0, gene.join(' '))
  const dessous = await page.evaluate(() => getComputedStyle(document.querySelector('.tambour')).zIndex)
  ck('l anneau passe derrière les textes', dessous === '-1', dessous)
  const taille = await page.locator('.enemy-sprite').boundingBox()
  ck('la cible fait au moins 44 px', taille.width >= 44 && taille.height >= 44, `${Math.round(taille.width)} × ${Math.round(taille.height)}`)
  await capture(page, `repos-${vue.width}`)
  await centrer(page)
  await tenir(page, 9)
  const dehors = await page.evaluate(() => [...document.querySelectorAll('.tambour .fond, .pop')].filter(e => {
    const r = e.getBoundingClientRect()
    return r.left < 0 || r.right > window.innerWidth
  }).map(e => e.textContent.trim() || 'cible'))
  ck('ni la cible ni un chiffre ne sort de l écran', dehors.length === 0, dehors.join(' | '))
  ck('l aura dorée est là', await page.locator('.tambour.transe').count() === 1)
  await capture(page, `pleine-${vue.width}`)
  await tenir(page, 1, 400)
  ck('un clic à contretemps se voit', await page.locator('.tambour .coup.rate').count() === 1)
  await capture(page, `rate-${vue.width}`)
  await centrer(page, 65)
  await tenir(page, 1)
  ck('toucher l anneau compte aussi', await verdict(page) !== 'rate')
  ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

titre('2. En rythme, on frappe plus fort et la cadence monte')
{
  const { ctx, page } = await ouvrir(nav, partie(3))
  await centrer(page)
  await espionner(page)
  const montee = []
  for (let i = 0; i < 6; i++) { await tenir(page, 1); montee.push(await cadence(page)) }
  ck('la cadence monte à chaque coup, jusqu à 8', montee[0] > 0 && montee.every((p, i) => i === 0 || p >= montee[i - 1]) && montee.at(-1) === 8, montee.join(' '))
  const enRythme = (await envols(page, 'rythme')).map(chiffre)
  await jusqua(page, async () => await cadence(page) === 0)
  const avant = await vie(page)
  await tenir(page, 8, 400)
  const contretemps = (await envols(page, 'damage')).map(chiffre)
  ck('un coup en rythme vaut plus du double', contretemps.length > 0 && mediane(enRythme) > 2 * mediane(contretemps), `${mediane(enRythme)} contre ${mediane(contretemps)}`)
  ck('les PV de l ennemi baissent aussi à contretemps', await vie(page) < avant)
  await ctx.close()
}

titre('3. Marteler fait moins que tenir le rythme')
{
  const { ctx, page } = await ouvrir(nav, partie(3))
  await centrer(page)
  await page.evaluate(() => { Math.random = () => 0.99 })
  const mesurer = async (jouer) => { const avant = await vie(page); await jouer(); return avant - await vie(page) }
  const tenu = await mesurer(() => tenir(page, 12))
  await jusqua(page, async () => await cadence(page) === 0)
  const martele = await mesurer(async () => {
    const fin = Date.now() + 9600
    while (Date.now() < fin) { await cliquer(page); await page.waitForTimeout(80) }
  })
  ck('les PV perdus en 9,6 s le disent, critiques mis de côté', tenu > martele * 1.25, `${tenu} en rythme, ${martele} en martelant`)
  ck('marteler ne donne aucune cadence', await cadence(page) <= 1, `${await cadence(page)}`)
  await ctx.close()
}

titre('4. Le silence, le bouton gardé enfoncé, l onglet gelé')
{
  const { ctx, page } = await ouvrir(nav, partie(3))
  await centrer(page)
  await tenir(page, 5)
  const haut = await cadence(page)
  const descente = []
  await jusqua(page, async () => { descente.push(await cadence(page)); return descente.at(-1) === 0 }, { pas: 200 })
  ck('la cadence retombe marche par marche', haut === 8 && new Set(descente).size >= 8, [...new Set(descente)].join(' '))
  await viser(page)
  const avant = await vie(page)
  await page.mouse.down()
  const apresUn = await vie(page)
  await page.waitForTimeout(4000)
  ck('garder le bouton enfoncé ne frappe qu une fois', avant > apresUn && await vie(page) === apresUn, `${avant} → ${apresUn} → ${await vie(page)}`)
  ck('et ne tient aucune cadence', await cadence(page) === 0)
  await page.mouse.up()
  await tenir(page, 2)
  const pose = await cadence(page)
  await page.evaluate(() => { const fin = performance.now() + 6000; while (performance.now() < fin); })
  ck('six secondes de gel ne donnent rien et vident la cadence', pose > 0 && await jusqua(page, async () => await cadence(page) === 0, { max: 3 }), `${pose} → ${await cadence(page)}`)
  await viser(page, -60)
  const gel = page.evaluate(() => { const fin = performance.now() + 260; while (performance.now() < fin); })
  await page.waitForTimeout(60)
  await Promise.all([gel, cliquer(page)])
  ck('un clic à l heure pendant un ralenti reste jugé à l heure', await verdict(page) !== 'rate', await verdict(page))
  await ctx.close()
}

titre('5. Le clavier')
{
  const { ctx, page } = await ouvrir(nav, partie(3))
  for (let i = 0; i < 5; i++) { await viser(page); await page.keyboard.press('Space') }
  ck('la barre d espace tient le rythme', await cadence(page) === 8, `${await cadence(page)}`)
  await jusqua(page, async () => await cadence(page) === 0)
  await page.locator('.enemy-sprite').focus()
  await viser(page, 400)
  const avant = await vie(page)
  await page.keyboard.down('Enter')
  const apresUn = await vie(page)
  for (let i = 0; i < 30; i++) { await page.keyboard.down('Enter'); await page.waitForTimeout(40) }
  await page.keyboard.up('Enter')
  ck('Entrée gardée enfoncée ne frappe qu une fois', avant > apresUn && await vie(page) === apresUn, `${avant} → ${apresUn} → ${await vie(page)}`)
  await page.locator('.enemy-sprite').blur()
  await page.click('.header-btn:has-text("Améliorer")')
  await page.waitForSelector('.modal')
  const sous = await vie(page)
  await page.evaluate(() => document.activeElement?.blur())
  await page.keyboard.press('Space')
  ck('sous une fenêtre ouverte, l espace ne frappe pas', await vie(page) === sous)
  await ctx.close()
}

titre('6. Le doigt')
{
  const { ctx, page } = await ouvrir(nav, partie(3), { width: 375, height: 740, hasTouch: true, isMobile: true })
  const b = await page.locator('.enemy-sprite').boundingBox()
  await espionner(page)
  for (let i = 0; i < 5; i++) { await viser(page); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2) }
  const coups = (await envols(page, 'rythme')).length
  ck('chaque toucher frappe une seule fois, en rythme', coups === 5 && await cadence(page) === 8, `${coups} coups, cadence ${await cadence(page)}`)
  await ctx.close()
}

titre('7. Les crans se gagnent et se voient')
for (const [record, max, pas, onde, critique] of [[2, 4, false, false, false], [3, 8, true, false, false], [8, 12, true, true, false], [13, 16, true, true, true]]) {
  const { ctx, page } = await ouvrir(nav, partie(record, { currentZone: 13, zonesUnlocked: 13, wave: 3, counts: ARMEE }))
  const chance = async () => Number((await page.textContent('header')).match(/(\d+)\s*%/)?.[1])
  const avant = await chance()
  await centrer(page)
  await espionner(page)
  await tenir(page, 16)
  const vus = { pas: (await envols(page, 'pas')).length > 0, onde: (await envols(page, 'onde')).length > 0 }
  const gain = await chance() - avant
  ck(`record ${record} : cadence ${max}, armée ${pas ? 'qui charge' : 'au repos'}, ${onde ? 'onde' : 'pas d onde'}, critique ${critique ? '+10' : 'inchangé'}`,
    await cadence(page) === max && vus.pas === pas && vus.onde === onde && (critique ? gain === 10 : gain === 0),
    `${await cadence(page)} ${JSON.stringify(vus)} +${gain}`)
  await page.click('.header-btn:has-text("Améliorer")')
  await page.waitForSelector('.tambour-cran')
  const fermes = await page.locator('.tambour-cran.ferme').count()
  ck(`record ${record} : la fenêtre Améliorer montre ${max / 4} crans ouverts sur 4`, fermes === 4 - max / 4, `${fermes} fermés`)
  await ctx.close()
}
{
  const { ctx, page } = await ouvrir(nav, partie(2, { currentZone: 3, zonesUnlocked: 3, wave: 99, counts: { ...PERSONNE, champion: 4000 } }))
  const annonce = await jusqua(page, async () => (await page.textContent('body')).includes("Tambour : Le Pas de l'armée !"), { pas: 100, max: 150 })
  ck('battre le boss de la zone 3 annonce le nouveau cran', annonce)
  await posee(page, '.zone-feat')
  await capture(page, 'cran-gagne')
  ck('l anneau gagne un quart', await jusqua(page, async () => await page.locator('.tambour .fond.ferme').count() === 2))
  await ctx.close()
}

for (const vue of VUES) {
  const { ctx, page } = await ouvrir(nav, partie(8), vue)
  await page.locator('.header-btn').first().click()
  await posee(page, '.tambour-carte')
  const coupes = await page.evaluate(() => [...document.querySelectorAll('.tambour-carte, .tambour-cran, .tambour-cran span')]
    .filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map(e => e.textContent.trim()))
  ck(`${vue.width} px : la carte du Tambour tient dans la fenêtre`, coupes.length === 0, coupes.join(' | '))
  await capture(page, `caserne-${vue.width}`)
  await ctx.close()
}

const TAMBOURS = ['masse_briseur', 'gantelet_brise', 'timbales_guerre', 'grelots_fou']
const SLOTS = ['arme', 'armure', 'banniere', 'amulette']
const tambours = (palier) => Object.fromEntries(SLOTS.map((slot, i) => [slot,
  i < palier ? { uid: i + 1, defId: TAMBOURS[i], rarity: 'commun', level: 0, patine: 0 } : null]))
titre('8. Les Tambours')
for (const vue of VUES) {
  for (const palier of [2, 4]) {
    const { ctx, page, erreurs } = await ouvrir(nav, partie(13, { wave: 3, counts: ARMEE, equipped: tambours(palier), nextReliqueUid: 10 }), vue)
    const qui = `${vue.width} px, ${palier} pièces`
    ck(`${qui} : les baguettes sous l anneau`, await page.locator('.tambour .baguettes').count() === 1)
    ck(`${qui} : ${palier === 4 ? 'un second cercle' : 'pas de second cercle'}`, await page.locator('.tambour .second').count() === (palier === 4 ? 1 : 0))
    await centrer(page)
    await tenir(page, 1)
    const premier = await cadence(page)
    ck(`${qui} : un coup parfait donne ${palier === 4 ? 4 : 2}`, premier === (palier === 4 ? 4 : 2), `${premier}`)
    ck(`${qui} : ${palier === 4 ? 'une étincelle' : 'pas d étincelle'}`, await page.locator('.tambour .etincelle').count() === (palier === 4 ? 1 : 0))
    if (palier === 4) {
      const phases = await page.evaluate(() => ['.anneau', '.second'].map(c => document.querySelector(`.tambour ${c}`).getAnimations()[0].startTime))
      ck(`${qui} : le second cercle bat avec l anneau`, phases[0] === phases[1], phases.join(' / '))
    }
    await tenir(page, 8)
    ck(`${qui} : l anneau plein vire à l orange`, await page.evaluate(() => getComputedStyle(document.querySelector('.tambour .plein')).stroke) === 'rgb(255, 154, 61)')
    await page.waitForTimeout(550)
    await capture(page, `tambours-${palier}-${vue.width}`)
    const plein = await cadence(page)
    await page.waitForTimeout(2050)
    ck(`${qui} : la cadence tient après trois battements de silence`, await cadence(page) === plein, `${plein} → ${await cadence(page)}`)
    await page.waitForTimeout(1800)
    ck(`${qui} : puis elle baisse`, await cadence(page) < plein, `${plein} → ${await cadence(page)}`)
    ck(`${qui} : pas de débordement horizontal`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    ck(`${qui} : aucune erreur console`, erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
    await ctx.close()
  }
}

await nav.close()
bilan()
