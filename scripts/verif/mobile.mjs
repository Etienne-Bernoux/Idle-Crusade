// Sonde : le jeu est-il JOUABLE sur un téléphone ?
//
// Elle existe parce qu'un contrôle plus simple a menti pendant des semaines :
// `scrollWidth <= innerWidth` restait vert alors que la barre de ressources
// s'étendait sur le double du viewport. La cause : `overflow-x: hidden` ne
// résout pas un débordement, il le CACHE — y compris au test.
//
// On mesure donc quatre familles de défauts, et surtout la jouabilité : un
// écran parfaitement contenu peut être inutilisable.
import { chromium, ouvrir, ck, titre, bilan, jusqua, SAVE, BRANCHE } from './_socle.mjs'
import { TREE } from '../../src/lib/tree.js'
import { zoneAt } from '../../src/lib/content.js'

const LARGEURS = [320, 360, 375, 414, 768]

// Un élément n'est « inatteignable » que s'il sort du viewport SANS qu'aucun
// ancêtre défilable ne puisse l'y amener. Sans cette nuance, tout contenu d'un
// cadre à défilement est un faux positif — trois itérations perdues à
// « corriger » un arbre qui allait très bien.
const AUDIT = `(() => {
  const vw = innerWidth, out = { page: [], hors: [], petits: [], coupes: [] }
  if (document.documentElement.scrollWidth > vw + 1) out.page.push(document.documentElement.scrollWidth + ' > ' + vw)
  const defilable = el => { for (let a = el.parentElement; a; a = a.parentElement) {
    const o = getComputedStyle(a).overflowX
    if ((o === 'auto' || o === 'scroll') && a.scrollWidth > a.clientWidth + 1) return true } return false }
  const nom = el => (typeof el.className === 'string' && el.className.trim())
    ? '.' + el.className.trim().split(/\\s+/)[0] : el.tagName
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect()
    if (!r.width && !r.height) continue
    if ((r.right > vw + 1 || r.left < -1) && !defilable(el)) out.hors.push(nom(el))
  }
  for (const el of document.querySelectorAll('button, [role=button]')) {
    const r = el.getBoundingClientRect()
    if (!r.width && !r.height) continue
    if (r.height < 32 || r.width < 32) out.petits.push(nom(el) + ' ' + Math.round(r.width) + '×' + Math.round(r.height))
  }
  for (const el of document.querySelectorAll('.header-btn, .resource, .unit-name, .compo-ratio, .zone-name, .modal-title')) {
    if (el.scrollWidth > el.clientWidth + 2) out.coupes.push(nom(el))
  }
  const u = a => [...new Set(a)]
  return { page: out.page, hors: u(out.hors), petits: u(out.petits), coupes: u(out.coupes) }
})()`

const PARTIE = SAVE({
  gold: 5e8, counts: { paysan: 30, soldat: 10, chevalier: 3, champion: 0 },
  currentZone: 12, zonesUnlocked: 12, zonesCleared: 11, wave: 3,
  gloire: 900000, deepestEver: 14, legendeDeepest: 14, prestigeCount: 12,
  legendePoints: 120, legendeCount: 2, bossKills: 400, buyMode: 'max',
})

const nav = await chromium.launch({ channel: 'chrome', headless: true })

for (const w of LARGEURS) {
  titre(`═══ ${w} px ═══`)
  const { ctx, page, erreurs } = await ouvrir(nav, PARTIE, { width: w, height: 740, hasTouch: true, isMobile: w < 600 })
  const propre = a => a.page.length === 0 && a.hors.length === 0 && a.petits.length === 0 && a.coupes.length === 0

  ck(`${w} · écran principal sain`, propre(await page.evaluate(AUDIT)), JSON.stringify(await page.evaluate(AUDIT)))

  // JOUABILITÉ : peut-on agir, pas seulement regarder ?
  const recrutable = await page.$('.unit:not(.locked):not(.insolvable)')
  ck(`${w} · on peut recruter`, !!recrutable)
  if (recrutable) await recrutable.click()

  const actifs = await page.$$('.active-btn')
  const tousVus = await page.evaluate(() => [...document.querySelectorAll('.active-btn')]
    .every(e => { const r = e.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.height >= 40 }))
  // Depuis les boss télégraphiés, il faut presser le bon actif en 4,8 s : un
  // défilement cacherait précisément celui qu'il faut.
  ck(`${w} · les 4 actifs sont visibles et pressables ensemble`, actifs.length === 4 && tousVus)

  for (const [nom, sel] of [['Succès', '.header-btn:has-text("Succès")'], ['Arbre', '.header-btn:has-text("Arbre")'],
    ['Réglages', '.header-btn:has-text("Réglages")'], ['Croisade', '.header-btn.crusade']]) {
    const b = await page.$(sel)
    if (!b) { ck(`${w} · ${nom} présent`, false, 'absent'); continue }
    await b.click(); await page.waitForTimeout(300)
    const a = await page.evaluate(AUDIT)
    ck(`${w} · ${nom} tient dans l écran`, await page.isVisible('.modal') && propre(a), JSON.stringify({ hors: a.hors, petits: a.petits }))
    await page.click('.modal-btn.ghost').catch(() => {})
    await page.waitForTimeout(200)
  }

  const sac = await page.$('.bag-open')
  if (sac) {
    await sac.click(); await page.waitForTimeout(300)
    const a = await page.evaluate(AUDIT)
    ck(`${w} · Sac de reliques tient dans l écran`, await page.isVisible('.bag-screen') && propre(a), JSON.stringify({ hors: a.hors, petits: a.petits }))
    await page.click('.modal-btn.ghost').catch(() => {})
    await page.waitForTimeout(200)
  } else ck(`${w} · Sac de reliques présent`, false, 'absent')

  await page.click('.header-btn:has-text("Arbre")').catch(() => {})
  await page.waitForTimeout(350)
  const arbre = await page.evaluate(() => {
    const c = document.querySelector('.tree-canvas')?.getBoundingClientRect()
    const vus = [...document.querySelectorAll('.tree-canvas .phone-node')].map(e => e.getBoundingClientRect())
    const achat = document.querySelector('.tree-detail .modal-btn')?.getBoundingClientRect()
    return !!c && !!achat && {
      cadre: c.left >= -1 && c.right <= innerWidth + 1, noeuds: vus.length,
      horsCadre: vus.filter(r => r.left < c.left - 1 || r.right > c.right + 1).length,
      plusPetit: Math.round(Math.min(...vus.flatMap(r => [r.width, r.height]))),
      achatEnVue: achat.top >= 0 && achat.bottom <= innerHeight && achat.height >= 44,
    }
  })
  ck(`${w} · l Arbre tient en largeur, ses nœuds et son bouton sont sous le doigt`,
     arbre && arbre.cadre && arbre.noeuds > 0 && arbre.horsCadre === 0 && arbre.plusPetit >= 44 && arbre.achatEnVue, JSON.stringify(arbre))
  await page.click('.modal-btn.ghost').catch(() => {})

  await page.click('.header-btn:has-text("Améliorer")')
  await page.waitForSelector('.barracks-list')
  await page.waitForTimeout(300)
  const fermer = () => page.evaluate(() => {
    const bouton = document.querySelector('.modal-actions .modal-btn')
    const r = bouton.getBoundingClientRect()
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: innerHeight,
      atteint: document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === bouton }
  })
  const enHaut = await fermer()
  await page.evaluate(() => { document.querySelector('.modal').scrollTop = 1e6 })
  const enBas = await fermer()
  ck(`${w} · Améliorer : Fermer reste sous le doigt du haut en bas`,
    [enHaut, enBas].every(f => f.atteint && f.top >= 0 && f.bottom <= f.h), JSON.stringify({ enHaut, enBas }))

  ck(`${w} · aucune erreur console`, erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

const piece = (uid, defId) => ({ uid, defId, rarity: 'rare', level: 0 })
const QUATRE_FAMILLES = SAVE({
  nextReliqueUid: 10, counts: { paysan: 30, soldat: 10 }, deepestEver: 3, zonesUnlocked: 3,
  equipped: {
    arme: piece(1, 'epee_pourfendeuse'), armure: piece(2, 'cape_plumes'),
    banniere: piece(3, 'timbales_guerre'), amulette: piece(4, 'amulette_os'),
  },
})

for (const w of LARGEURS) {
  titre(`Familles de reliques · ${w}`)
  const { ctx, page } = await ouvrir(nav, QUATRE_FAMILLES, { width: w, height: 740, hasTouch: true, isMobile: w < 600 })
  const puces = await page.$$eval('.famille-puce', bs => bs.map(b => b.getBoundingClientRect()))
  ck(`${w} · quatre puces de 44 px sur une seule ligne`,
    puces.length === 4 && puces.every(r => r.height >= 44 && r.width >= 44 && r.top === puces[0].top), JSON.stringify(puces))
  await page.click('.famille-puce >> nth=0')
  const a = await page.evaluate(AUDIT)
  ck(`${w} · le détail d une famille tient dans l écran`, await page.isVisible('.famille-detail') && a.page.length === 0 && a.hors.length === 0, JSON.stringify(a))
  await ctx.close()
}

const ARBRE_PLEIN = ['racine', 'champion', 'intendant', 'chatiment', 'paladin',
  ...TREE.filter(n => n.effect?.bannerPct).map(n => n.id)]
const BOSS = zoneAt(4)
const TARD = (o = {}) => SAVE({
  gold: 3, counts: { paysan: 40, soldat: 12, chevalier: 4, champion: 0, paladin: 0 }, treeNodes: ARBRE_PLEIN,
  currentZone: 4, zonesUnlocked: 4, zonesCleared: 3, deepestEver: 14, legendeDeepest: 14, prestigeCount: 12,
  gloire: 900000, legendePoints: 120, legendeCount: 2, autoRecruitOn: false,
  serment: { id: 'mains', cible: 16 }, sceaux: { pelerin: 13, solde: 19 },
  wave: BOSS.waves, enemyName: BOSS.boss.name, enemyHp: Math.round(BOSS.boss.hpMax / 2),
  bossFired: [0, 1], bossMissed: [], bossPending: 'carapace', bossTicksLeft: 6, ...o,
})
const NEUF = (o = {}) => SAVE({ gold: 80, counts: {}, ...o })
const tel = (width = 375, height = 740) => ({ width, height, hasTouch: true, isMobile: true })
const BUREAU = { width: 1280, height: 900 }

const degages = (page, selecteurs) => page.evaluate((sels) => sels.filter((sel) => {
  const el = document.querySelector(sel)
  if (!el) return true
  const r = el.getBoundingClientRect()
  return ![[0.1, 0.5], [0.5, 0.5], [0.9, 0.5]].every(([x, y]) =>
    el.contains(document.elementFromPoint(r.left + r.width * x, r.top + r.height * y)))
}), selecteurs)

const petitsTextes = (page) => page.evaluate(() => {
  const out = []
  const marche = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let n = marche.nextNode(); n; n = marche.nextNode()) {
    const el = n.parentElement
    if (!/[\p{L}\p{N}]/u.test(n.textContent) || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
    const r = el.getBoundingClientRect()
    if (r.width <= 2 || r.height <= 2) continue
    const px = parseFloat(getComputedStyle(el).fontSize)
    if (px < 11.95) out.push(`${n.textContent.trim().slice(0, 24)} ${px.toFixed(1)}`)
  }
  return [...new Set(out)]
})

const sous44 = (page, selecteur) => page.evaluate((sel) => [...document.querySelectorAll(sel)]
  .filter(e => e.checkVisibility())
  .map(e => e.getBoundingClientRect())
  .filter(r => r.width < 43.5 || r.height < 43.5)
  .map(r => `${Math.round(r.width)}×${Math.round(r.height)}`), selecteur)

const croisements = (page, a, b) => page.evaluate(([x, y]) => {
  const boites = (sel) => [...document.querySelectorAll(sel)].filter(e => e.checkVisibility()).map(e => [e, e.getBoundingClientRect()])
  const out = []
  for (const [ea, ra] of boites(x)) for (const [eb, rb] of boites(y)) {
    if (ea.contains(eb) || eb.contains(ea)) continue
    if (ra.left < rb.right - 1 && rb.left < ra.right - 1 && ra.top < rb.bottom - 1 && rb.top < ra.bottom - 1) {
      out.push(`${ea.className} × ${eb.className}`)
    }
  }
  return out
}, [a, b])

const court = (v) => v.length === 0

for (const vp of [tel(), tel(320, 640)]) {
  const w = vp.width
  titre(`Lot 1 · ${w} · la barre des compétences, boss qui annonce`)
  const { ctx, page } = await ouvrir(nav, TARD(), vp)
  const barre = await page.evaluate(() => Math.round(document.querySelector('.actives').getBoundingClientRect().height))
  ck(`${w} · la barre tient en une rangée`, barre <= 66, `${barre} px`)
  ck(`${w} · cinq compétences de 44 px au moins`, (await page.locator('.active-btn').count()) === 5 && court(await sous44(page, '.active-btn')))
  const caches = await degages(page, ['.hp-bar', '.dps-readout', '.telegraph'])
  if (w > 320) ck(`${w} · points de vie, dégâts et annonce restent découverts`, court(caches), caches.join(', '))
  const effets = await page.evaluate(() => [...document.querySelectorAll('.active-btn .brief')]
    .filter(e => e.checkVisibility() && e.textContent.trim() && e.scrollWidth <= e.parentElement.clientWidth).length)
  ck(`${w} · chaque compétence écrit son effet`, effets === 5, `${effets}/5`)
  ck(`${w} · la parade attendue est mise en avant`, (await page.locator('.active-btn.awaited').count()) === 1)
  await page.locator('.active-btn', { hasText: 'Cri de Guerre' }).click()
  ck(`${w} · la compétence lancée compte son temps d'effet`, await jusqua(page, async () =>
    (await page.locator('.active-btn.active .recharge.actif').count()) === 1
    && Number((await page.textContent('.active-btn.active .recharge.actif')).replace(/\D/g, '')) <= 10
    && await page.locator('.active-btn.active .actif-barre').isVisible(), { pas: 100, max: 10 }))
  if (process.argv[4]) await page.screenshot({ path: `${process.argv[4]}/actif-${w}.png` })
  ck(`${w} · la recharge se compte en secondes`, await jusqua(page, async () =>
    (await page.locator('.active-btn .recharge').count()) === 1
    && /^\d+ s$/.test((await page.textContent('.active-btn .recharge')).trim()), { pas: 100, max: 10 }))
  ck(`${w} · aucun débordement horizontal`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  const noms = await croisements(page, '.quest', '.enemy-name')
  ck(`${w} · les quêtes laissent lire le nom de l'ennemi`, court(noms), noms.join(', '))
  const tombes = await croisements(page, '.flags', '.enemy-name, .quests, .hp-bar, .dps-readout, .telegraph, .compo, .enemy-sprite, .army')
  ck(`${w} · les étendards ne couvrent rien`, court(tombes) && (await page.locator('.flags').count()) === 1, tombes.join(', '))
  const petits = await petitsTextes(page)
  ck(`${w} · aucun texte sous 12 px`, court(petits), petits.join(', '))
  const doigts = await sous44(page, '.buy-mode, .header-btn, .quest, .active-btn')
  ck(`${w} · cibles de 44 px`, court(doigts), doigts.join(', '))
  const muets = await page.evaluate(() => [...document.querySelectorAll('.header-btn, .resource')]
    .filter(e => e.checkVisibility() && ![...e.querySelectorAll('.label, .display')].some(l => l.checkVisibility() && parseFloat(getComputedStyle(l).fontSize) >= 11.95))
    .map(e => e.textContent.trim().slice(0, 20)))
  ck(`${w} · compteurs et boutons de l'en-tête portent un mot`, court(muets), muets.join(', '))
  const tete = await page.evaluate(() => Math.round(document.querySelector('header').getBoundingClientRect().height))
  ck(`${w} · l'en-tête garde sa hauteur`, tete <= (w > 320 ? 110 : 150), `${tete} px`)
  const rares = await page.locator('header .title, .resource.crit, .resource.croisades').evaluateAll(els => els.filter(e => e.checkVisibility()).length)
  ck(`${w} · titre, critique et numéro de Croisade laissent la place au combat`, rares === 0, String(rares))
  const badges = await page.locator('.header-btn .badge').allTextContents()
  ck(`${w} · les gains en attente passent par le format`, badges.every(b => !/\d{4}/.test(b)), badges.join(' '))
  const buts = await page.locator('.quest-goal').evaluateAll(els => els.filter(e => e.checkVisibility() && /\d/.test(e.textContent)).length)
  ck(`${w} · chaque quête écrit sa cible`, buts === (await page.locator('.quest').count()) && buts > 0, String(buts))
  await ctx.close()
}

titre('Lot 1 · le Vœu de Silence se voit')
{
  const { ctx, page } = await ouvrir(nav, TARD({ serment: null, voeu: 'silence', treeNodes: [...ARBRE_PLEIN, ...BRANCHE('guerre')] }), tel())
  const gris = await page.evaluate(() => [...document.querySelectorAll('.active-btn')].every(e =>
    getComputedStyle(e).filter.includes('grayscale') && e.innerText.includes('🤫')))
  ck('les compétences muettes sont grisées et le disent', gris)
  await ctx.close()
}

titre('Lot 1 · première recrue')
{
  const { ctx, page } = await ouvrir(nav, NEUF(), tel())
  const appel = page.locator('.premiere-recrue')
  ck('l\'appel à recruter est à l\'écran sans défiler', await appel.isVisible() && court(await degages(page, ['.premiere-recrue'])))
  ck('pas de Composition sans troupe', (await page.locator('.compo').count()) === 0)
  for (let i = 0; i < 3 && await appel.isVisible(); i++) await appel.click()
  ck('il disparaît après trois recrues', (await appel.count()) === 0)
  ck('la Composition vient avec la première troupe', (await page.locator('.compo').count()) === 1)
  await ctx.close()
}

for (const vp of [tel(), BUREAU]) {
  const w = vp.width
  titre(`Lot 1 · ${w} · succès, fenêtres, boutons éteints`)
  const { ctx, page } = await ouvrir(nav, NEUF({ counts: { paysan: 24 }, gold: 5e6, gloire: 0, prestigeCount: 1 }), vp)
  await page.locator('.unit:not(.locked)').first().click()
  ck(`${w} · le succès s'annonce`, await jusqua(page, () => page.isVisible('.achievement-toast'), { pas: 100, max: 40 }))
  const couverts = await croisements(page, '.achievement-toast', 'button, [role=button]')
  ck(`${w} · il ne couvre aucune commande`, court(couverts), couverts.join(', '))
  ck(`${w} · il laisse passer le toucher`, await page.evaluate(() => {
    const t = document.querySelector('.achievement-toast')
    return !!t && getComputedStyle(t).pointerEvents === 'none'
  }))
  ck(`${w} · il dit ce qui est multiplié`, /(Dégâts|Or|reliques|Gloire) \+[\d,]+\s*%/.test(await page.textContent('.achievement-toast').catch(() => '')))

  for (const nom of ['Succès', 'Arbre', 'Réglages', 'Croisade']) {
    const bouton = page.locator('.header-btn', { hasText: nom })
    await bouton.click()
    await page.waitForTimeout(350)
    await page.keyboard.press('Escape')
    ck(`${w} · ${nom} se ferme avec Échap`, await jusqua(page, async () => (await page.locator('.modal').count()) === 0, { pas: 100, max: 8 }))
    ck(`${w} · ${nom} rend le focus à son bouton`, await bouton.evaluate(e => e === document.activeElement))
    if ((await page.locator('.modal').count()) === 0) await bouton.click()
    await page.waitForTimeout(350)
    const fond = await page.evaluate(() => document.elementFromPoint(3, 3)?.classList.contains('modal-backdrop'))
    if (fond) {
      await page.mouse.click(3, 3)
      ck(`${w} · ${nom} se ferme en touchant le fond`, await jusqua(page, async () => (await page.locator('.modal').count()) === 0, { pas: 100, max: 8 }))
    }
    if ((await page.locator('.modal').count()) > 0) await page.locator('.modal .modal-btn.ghost, .modal .close').first().click()
    await page.waitForTimeout(300)
  }

  await page.locator('.header-btn', { hasText: 'Arbre' }).click()
  await page.waitForTimeout(400)
  const achat = page.locator('.tree-detail .modal-btn.primary').first()
  if ((await achat.count()) === 0) await page.locator('.tree-canvas [class*=node]').first().click()
  ck(`${w} · l'Arbre dit la Gloire qui manque`, /Il te manque[\s\S]*Gloire/.test(await achat.innerText().catch(() => '')))
  ck(`${w} · son bouton éteint a l'air éteint`, await achat.evaluate(e => e.disabled
    && getComputedStyle(e).cursor === 'not-allowed' && getComputedStyle(e).backgroundImage === 'none'
    && getComputedStyle(e).backgroundColor === 'rgb(51, 46, 41)').catch(() => false))
  if (w < 900) {
    const petits = await petitsTextes(page)
    ck(`${w} · Arbre : aucun texte sous 12 px`, court(petits), petits.join(', '))
    const doigts = await sous44(page, '.tree-tab, [role=tab]')
    ck(`${w} · Arbre : onglets de 44 px`, court(doigts), doigts.join(', '))
  }
  await ctx.close()
}

titre('Lot 1 · le héraut parle')
for (const vp of [tel(), BUREAU]) {
  const w = vp.width
  const { ctx, page } = await ouvrir(nav, SAVE({
    gold: 0, counts: { paysan: 1 }, currentZone: 12, zonesUnlocked: 12, zonesCleared: 11, wavesCleared: 400,
    deepestEver: 12, legendeDeepest: 12,
  }), vp)
  const avant = await page.evaluate(() => Math.round(document.querySelector('header').getBoundingClientRect().height))
  ck(`${w} · le héraut arrive`, await jusqua(page, () => page.isVisible('.herald')))
  const dit = await page.locator('.herald-bulle').boundingBox().catch(() => null)
  ck(`${w} · il dit quoi faire, sans sortir de l'écran`, !!dit && dit.x >= 0 && dit.x + dit.width <= vp.width
    && (await page.textContent('.herald-bulle')).trim() === 'Pars en Croisade !')
  const masques = await croisements(page, '.herald', '.header-btn .label')
  ck(`${w} · il ne masque aucun libellé`, court(masques), masques.join(', '))
  const apres = await page.evaluate(() => Math.round(document.querySelector('header').getBoundingClientRect().height))
  ck(`${w} · l'en-tête ne bouge pas`, apres === avant, `${avant} → ${apres}`)
  ck(`${w} · la bulle s'en va`, await jusqua(page, async () => (await page.locator('.herald-bulle').count()) === 0, { pas: 500, max: 20 }))
  await ctx.close()
}

titre('Les jetons de l\'armée comptée')
for (const w of [320, 375, 768]) {
  const { ctx, page, erreurs } = await ouvrir(nav, SAVE({
    gold: 0, counts: { paysan: 12000, soldat: 600, chevalier: 150, champion: 20, paladin: 3 },
    currentZone: 11, zonesUnlocked: 11, zonesCleared: 10, deepestEver: 10,
  }), { width: w, height: 740, hasTouch: true, isMobile: w < 600 })
  const mesure = () => page.evaluate(() => [...document.querySelectorAll('[data-jeton]')].map(j => {
    j.scrollIntoView({ block: 'center' })
    const r = j.getBoundingClientRect()
    const points = [[r.width / 2, r.height / 2], [6, r.height / 2], [r.width - 6, r.height / 2], [r.width / 2, 6], [r.width / 2, r.height - 6]]
    return {
      largeur: Math.round(r.width), hauteur: Math.round(r.height), dedans: r.left >= 0 && r.right <= innerWidth,
      touche: points.every(([x, y]) => j.contains(document.elementFromPoint(r.left + x, r.top + y))),
      coupe: [...j.querySelectorAll('span')].some(s => s.getBoundingClientRect().width > r.width),
    }
  }))
  const jetons = await mesure()
  const mini = w <= 320 ? 48 : 56
  ck(`${w} · cinq jetons d'au moins ${mini} px`, jetons.length === 5 && jetons.every(j => j.largeur >= mini && j.hauteur >= mini), JSON.stringify(jetons))
  ck(`${w} · tous dans l'écran, sans texte qui dépasse`, jetons.every(j => j.dedans && !j.coupe), JSON.stringify(jetons))
  ck(`${w} · le point touché est bien le jeton`, jetons.every(j => j.touche), JSON.stringify(jetons))
  ck(`${w} · aucun débordement horizontal`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.locator('[data-jeton="chevalier"]').focus()
  await page.keyboard.press('Enter')
  ck(`${w} · au clavier, la troupe part au camp`, await jusqua(page, async () => (await page.locator('[data-jeton="chevalier"][aria-pressed="true"]').count()) === 1))
  ck(`${w} · le jeton dit comment la rappeler`, (await page.locator('[data-jeton="chevalier"]').getAttribute('aria-label')) === 'Rappeler les chevaliers')
  ck(`${w} · aucune erreur console`, erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
  await ctx.close()
}

titre('Le sac · les filtres tiennent dans leur rangée')
const SAC_GARNI = SAVE({
  nextReliqueUid: 10, deepestEver: 3, zonesUnlocked: 3,
  inventory: [piece(1, 'epee_pourfendeuse'), piece(2, 'cape_plumes'), piece(3, 'timbales_guerre'), piece(4, 'amulette_os')],
})
for (const w of [320, 375]) {
  const { ctx, page } = await ouvrir(nav, SAC_GARNI, { width: w, height: 640, hasTouch: true, isMobile: true })
  await page.locator('.bag-open').click()
  ck(`${w} · le sac montre ses filtres`, await jusqua(page, async () => (await page.locator('.bag-filter.slot').count()) === 4, { pas: 100, max: 20 }))
  await page.waitForTimeout(400)
  const debords = await page.evaluate(() => [...document.querySelectorAll('.bag-filters, .bag-filter')]
    .filter(e => e.scrollWidth > e.clientWidth)
    .map(e => `${e.textContent.trim().slice(0, 12)} ${e.scrollWidth} > ${e.clientWidth}`))
  ck(`${w} · aucun filtre ne déborde`, court(debords), debords.join(', '))
  const petits = await sous44(page, '.bag-filter')
  ck(`${w} · filtres de 44 px au moins`, court(petits), petits.join(', '))
  await ctx.close()
}

titre('Ordinateur · la recharge ne chevauche pas la description')
for (const width of [1280, 901]) {
  const { ctx, page } = await ouvrir(nav, TARD(), { width, height: 900 })
  for (const bouton of await page.locator('.active-btn').all()) await bouton.dispatchEvent('click')
  ck(`${width} · les effets finis, cinq recharges courent`, await jusqua(page, async () =>
    (await page.locator('.active-btn.active').count()) === 0
    && (await page.locator('.active-btn.cooling .recharge').count()) === 5, { pas: 250, max: 160 }))
  const chevauchements = await page.evaluate(() => [...document.querySelectorAll('.active-btn.cooling')].flatMap(bouton => {
    const sous = bouton.querySelector('.sub')
    const compte = bouton.querySelector('.recharge')
    if (!compte || !sous.checkVisibility({ visibilityProperty: true })) return []
    const px = Math.round(sous.getBoundingClientRect().bottom - compte.getBoundingClientRect().top)
    return px > 0 ? [`${bouton.querySelector('.label').textContent} ${px} px`] : []
  }))
  ck(`${width} · aucun compte posé sur la description`, court(chevauchements), chevauchements.join(', '))
  await ctx.close()
}

titre('Lot 1 · l\'annonce de Croisade ne couvre rien')
{
  const { ctx, page } = await ouvrir(nav, TARD({ bossPending: null, bossTicksLeft: 0, zonesCleared: 11, wavesCleared: 400 }), tel())
  await page.locator('.header-btn.crusade').click()
  await page.locator('.modal .modal-btn.primary', { hasText: 'Croisade' }).click()
  const annonce = page.locator('.victory-toast')
  ck('l\'annonce paraît', await jusqua(page, () => annonce.isVisible(), { pas: 100, max: 20 }))
  await page.waitForTimeout(400)
  const dessus = await croisements(page, '.victory-toast', '.serment-strip, .quests, .enemy, .hp-container, .dps-readout')
  ck('ni Serment, ni ennemi, ni dégâts sous elle', court(dessus), dessus.join(', '))
  ck('le nom de zone s\'efface derrière elle', await page.evaluate(() =>
    !document.querySelector('.zone-name')?.checkVisibility({ visibilityProperty: true, opacityProperty: true })))
  await ctx.close()
}

await nav.close()
bilan()
