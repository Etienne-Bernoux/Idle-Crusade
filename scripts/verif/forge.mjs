import { chromium, ouvrir, save, jusqua, ck, titre, bilan, SAVE, BRANCHE } from './_socle.mjs'
import { forgeCost, stackInventory, RELIQUES } from '../../src/lib/reliques.js'
import { SONS } from '../../src/lib/audio.js'
import { zoneAt } from '../../src/lib/content.js'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const VUES = [{ width: 1280, height: 900 }, { width: 375, height: 780, hasTouch: true, isMobile: true }]
const SANS_ARMEE = { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }
const NUS = { arme: null, armure: null, banniere: null, amulette: null }

const relique = (uid, defId, rarity, level = 0) => ({ uid, defId, rarity, level })
const partie = (o = {}) => SAVE({
  counts: SANS_ARMEE, gold: 5e6, deepestEver: 5, zonesUnlocked: 6, nextReliqueUid: 100, soundOn: true, volume: 0.3, ...o,
})
const arme = '.relic-line[data-slot="arme"]'
const capture = async (page, nom, vp) => {
  if (!process.env.CAPTURES) return
  const cible = await page.locator('.bag-screen').count() ? '.bag-screen' : '.reliques'
  await page.locator(cible).screenshot({ path: `${process.env.CAPTURES}/forge-${nom}-${vp.width}.png` })
}
const ouvrirSac = async (page) => {
  if (!await page.locator('.bag-open').count()) return
  await page.click('.bag-open')
  await page.waitForSelector('.bag-screen')
  await page.waitForTimeout(300)
}
const invitation = async (page) => (await page.locator('.bag-badge').allTextContents()).join('').trim()
const sansSac = async (page) => await page.locator('.relic-item, .relic-sacrifice').count() === 0
const tropPetits = (page, sel) => page.$$eval(sel, racines => racines.flatMap(racine => [racine, ...racine.querySelectorAll('*')])
  .filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12)
  .map(e => `${e.className} ${getComputedStyle(e).fontSize}`))
const ecouter = (page) => page.evaluate(() => {
  window.__notes = []
  const natif = AudioParam.prototype.setValueAtTime
  AudioParam.prototype.setValueAtTime = function (valeur, quand) { window.__notes.push(valeur); return natif.call(this, valeur, quand) }
})
const entendu = (page, id) => page.evaluate((note) => window.__notes.includes(note), SONS[id].from)
const sain = async (page, erreurs, nom) => {
  const debord = await page.evaluate(() => {
    const exces = (sel) => { const e = document.querySelector(sel); return e ? e.scrollWidth - e.clientWidth : 0 }
    return { page: document.documentElement.scrollWidth - innerWidth, panneau: exces('.reliques'), sac: exces('.bag-list') }
  })
  ck(`${nom} : pas de débordement horizontal`, debord.page <= 0 && debord.panneau <= 0 && debord.sac <= 0, JSON.stringify(debord))
  ck(`${nom} : aucune erreur console`, erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
}
const progression = (page) => page.evaluate((sel) => ({
  palier: document.querySelector(`${sel} .forge-tier`)?.textContent.trim(),
  enclumes: document.querySelectorAll(`${sel} .forge-pip.lit`).length,
  total: document.querySelectorAll(`${sel} .forge-pip`).length,
}), arme)
const mesurerForges = (page) => page.$$eval('.relic-forge', bs => bs.map(b => {
  const r = b.getBoundingClientRect()
  const carte = b.closest('.relic-line').getBoundingClientRect()
  return { h: Math.round(r.height), part: r.width / carte.width, dedans: r.left >= 0 && r.right <= innerWidth, coupe: b.scrollWidth > b.clientWidth, texte: b.textContent }
}))
const tapable = (b) => b.h >= 44 && b.part > 0.85 && b.dedans && !b.coupe

for (const vp of VUES) {
  const w = vp.width

  titre(`1. Icônes et bouton de forge — ${w}px`)
  {
    const inventory = [
      relique(5, 'hache_brisee', 'commun'), relique(6, 'oeil_faucon', 'rare'), relique(7, 'epee_pourfendeuse', 'legendaire'),
      relique(8, 'masse_briseur', 'rare'), relique(9, 'gantelet_brise', 'commun'), relique(10, 'anneau_corbeau', 'legendaire'),
    ]
    const { ctx, page, erreurs } = await ouvrir(nav, partie({
      gold: 1e6,
      equipped: {
        arme: relique(1, 'lame_rouillee', 'legendaire', 2), armure: relique(2, 'heaume_tueur_rois', 'rare', 3),
        banniere: relique(3, 'oriflamme', 'commun', 5), amulette: relique(4, 'lanterne_veilleur', 'legendaire', 3),
      },
      inventory,
    }), { ...vp, serviceWorkers: 'block' })
    const icones = (sel) => page.$$eval(sel, imgs => imgs.map(i => ({ ok: i.complete && i.naturalWidth > 0, src: i.src })))
    ck(`${w} · le sac n est plus sur l écran principal`, await sansSac(page))
    const ouvreur = await page.locator('.bag-open').count() ? await page.locator('.bag-open').boundingBox() : null
    ck(`${w} · le bouton du sac fait au moins 44 px`, ouvreur?.height >= 44, `${ouvreur?.height}`)
    const attendues = [['équipées', '.relic-line-icon img', 4], ['inventaire', '.relic-item img', inventory.length]]
    for (const [nom, sel, n] of attendues) {
      if (nom === 'inventaire') await ouvrirSac(page)
      await jusqua(page, async () => (await icones(sel)).filter(i => i.ok).length === n)
      const vues = await icones(sel)
      ck(`${w} · ${nom} : les ${n} icônes sont chargées`, vues.length === n && vues.every(i => i.ok), `${vues.filter(i => i.ok).length}/${vues.length}`)
      ck(`${w} · ${nom} : une icône différente par relique`, new Set(vues.map(i => i.src)).size === n)
    }
    if (await page.locator('.bag-screen').count()) await page.locator('.bag-screen .modal-btn').click()
    ck(`${w} · Fermer referme le sac`, await jusqua(page, async () => await page.locator('.bag-screen').count() === 0))

    const cadres = await page.$$eval('.relic-line-icon .relic-frame', fs => fs.map(f => getComputedStyle(f).borderTopColor))
    ck(`${w} · la couleur du cadre suit la rareté`, new Set(cadres).size === 3 && cadres[0] === cadres[3], cadres.join(' '))

    const boutons = await mesurerForges(page)
    ck(`${w} · trois boutons de forge, le slot au plafond n en a pas`, boutons.length === 3, `${boutons.length}`)
    ck(`${w} · chaque bouton fait au moins 44 px, sur toute la largeur`, boutons.every(tapable), JSON.stringify(boutons.map(b => [b.h, b.coupe])))
    ck(`${w} · le gain et le prix sont écrits dessus`, boutons.every(b => /\+[\d,]+\s%\s*→\s*\+[\d,]+\s%.*🪙/.test(b.texte)), boutons[0]?.texte.trim())

    const jauge = await page.evaluate(() => {
      const b = document.querySelector('.relic-line[data-slot="amulette"] .relic-forge')
      return { bloque: b.disabled, part: parseFloat(b.querySelector('.forge-fill').style.width) }
    })
    const voulu = 100 * 1e6 / forgeCost('legendaire', 3)
    ck(`${w} · trop chère, la jauge d or suit la bourse`, jauge.bloque && Math.abs(jauge.part - voulu) < 1, `${jauge.part.toFixed(1)} % pour ${voulu.toFixed(1)} %`)
    ck(`${w} · payable, le bouton s allume`, await page.locator(`${arme} .relic-forge.ready`).isEnabled())
    await sain(page, erreurs, `${w} · panneau garni`)
    await capture(page, 'panneau', vp)

    const dehors = await page.evaluate(() => performance.getEntriesByType('resource').map(r => r.name).filter(u => !u.startsWith('data:') && new URL(u).origin !== location.origin))
    ck(`${w} · le jeu ne charge rien hors de son propre serveur`, dehors.length === 0, dehors.slice(0, 2).join(' '))
    await ctx.route(/\.woff2|fonts\./, r => r.abort())
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.relic-forge')
    ck(`${w} · polices bloquées : la police de repli est bien à l écran`, await jusqua(page, () => page.evaluate(() => document.fonts.status === 'loaded' && ![...document.fonts].some(f => f.status === 'loaded'))))
    const repli = await mesurerForges(page)
    ck(`${w} · polices bloquées : aucun bouton de forge coupé`, repli.length === 3 && repli.every(tapable), JSON.stringify(repli.map(b => [b.h, b.coupe])))
    await capture(page, 'repli', vp)
    await ctx.close()
  }

  titre(`2. Forger — ${w}px`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, partie({ equipped: { ...NUS, arme: relique(1, 'lame_rouillee', 'legendaire', 2) } }), vp)
    await ecouter(page)
    const effetAvant = await page.textContent(`${arme} .relic-line-effect`)
    await page.click(`${arme} .relic-forge`)
    ck(`${w} · le coup de marteau se voit`, await page.locator('.forge-fx.forge .spark').count() > 0)
    ck(`${w} · et s entend`, await entendu(page, 'marteau'))
    await capture(page, 'coup', vp)
    await jusqua(page, async () => (await save(page)).equipped.arme.level === 3)
    const st = await save(page)
    ck(`${w} · un niveau de plus`, st.equipped.arme.level === 3, `+${st.equipped.arme.level}`)
    ck(`${w} · l or est débité du prix exact`, st.gold === 5e6 - forgeCost('legendaire', 2), `${st.gold}`)
    ck(`${w} · l effet affiché monte`, (await page.textContent(`${arme} .relic-line-effect`)) !== effetAvant, effetAvant)
    ck(`${w} · trois enclumes sur cinq`, JSON.stringify(await progression(page)) === JSON.stringify({ palier: 'Palier 1', enclumes: 3, total: 5 }))
    ck(`${w} · l effet visuel s efface`, await jusqua(page, async () => await page.locator('.forge-fx').count() === 0))
    await sain(page, erreurs, `${w} · forge`)
    await ctx.close()
  }

  titre(`3. Le plafond — ${w}px`)
  {
    const riche = (deepestEver, level) => partie({ gold: 1e15, deepestEver, equipped: { ...NUS, arme: relique(1, 'lame_rouillee', 'commun', level) } })
    const zone5 = await ouvrir(nav, riche(5, 4), vp)
    await zone5.page.click(`${arme} .relic-forge`)
    ck(`${w} · zone 5 : le +5 s atteint`, await jusqua(zone5.page, async () => (await save(zone5.page)).equipped.arme.level === 5))
    ck(`${w} · zone 5 : le bouton disparaît à +5`, await jusqua(zone5.page, async () => await zone5.page.locator(`${arme} .relic-forge`).count() === 0))
    ck(`${w} · zone 5 : cinq enclumes pleines`, (await progression(zone5.page)).enclumes === 5)
    const plein = (await zone5.page.textContent(`${arme} .forge-full`)).replace(/\s+/g, ' ')
    ck(`${w} · zone 5 : il dit quoi battre`, plein.includes("maximum pour l'instant") && plein.includes('zone 6') && plein.includes(zoneAt(6).name), plein.trim())
    await sain(zone5.page, zone5.erreurs, `${w} · plafond`)
    await zone5.ctx.close()

    const zone6 = await ouvrir(nav, riche(6, 5), vp)
    const p6 = await progression(zone6.page)
    ck(`${w} · zone 6 : palier 2, enclumes vides`, p6.palier === 'Palier 2' && p6.enclumes === 0, JSON.stringify(p6))
    for (let niveau = 6; niveau <= 10; niveau++) {
      await zone6.page.click(`${arme} .relic-forge`)
      await jusqua(zone6.page, async () => (await save(zone6.page)).equipped.arme.level === niveau)
    }
    ck(`${w} · zone 6 : la forge monte jusqu à +10`, (await save(zone6.page)).equipped.arme.level === 10)
    ck(`${w} · zone 6 : et s y arrête`, await jusqua(zone6.page, async () => await zone6.page.locator(`${arme} .relic-forge`).count() === 0))
    await zone6.ctx.close()

    const cor = await ouvrir(nav, partie({ gold: 1e15, equipped: { ...NUS, banniere: relique(1, 'cor_heraut', 'legendaire', 3) } }), vp)
    const banniere = '.relic-line[data-slot="banniere"]'
    ck(`${w} · un effet déjà à son maximum ne se vend plus`, await cor.page.locator(`${banniere} .relic-forge`).count() === 0
      && (await cor.page.textContent(`${banniere} .forge-full`)).includes('effet est au maximum'))
    await cor.ctx.close()
  }

  titre(`4. Pile et sacrifice — ${w}px`)
  {
    const inventory = [2, 3, 4, 5].map(uid => relique(uid, 'lame_rouillee', 'legendaire'))
    const { ctx, page, erreurs } = await ouvrir(nav, partie({ equipped: { ...NUS, arme: relique(1, 'lame_rouillee', 'legendaire', 1) }, inventory }), vp)
    ck(`${w} · le sacrifice n est plus sur l écran principal`, await sansSac(page))
    await ouvrirSac(page)
    ck(`${w} · quatre copies tiennent sur une ligne`, await page.locator('.relic-item').count() === stackInventory(inventory).length)
    ck(`${w} · marquée ×4`, (await page.textContent('.relic-item .relic-item-count')).trim() === '×4')
    ck(`${w} · le sacrifice est tapable`, (await page.locator('.relic-sacrifice').boundingBox()).height >= 44)
    ck(`${w} · le sacrifice annonce deux copies`, (await page.textContent('.relic-sacrifice')).includes('Sacrifier 2 copies'))
    await capture(page, 'pile', vp)
    await page.click('.relic-sacrifice')
    ck(`${w} · le sacrifice se voit`, await page.locator('.forge-fx.sacrifice .spark').count() > 0)
    await jusqua(page, async () => (await save(page)).inventory.length === 2)
    const st = await save(page)
    ck(`${w} · deux copies partent`, st.inventory.length === 2, `${st.inventory.length}`)
    ck(`${w} · un niveau de plus`, st.equipped.arme.level === 2, `+${st.equipped.arme.level}`)
    ck(`${w} · sans toucher à l or`, st.gold === 5e6, `${st.gold}`)
    ck(`${w} · la pile passe à ×2`, (await page.textContent('.relic-item .relic-item-count')).trim() === '×2')
    await sain(page, erreurs, `${w} · sacrifice`)
    await ctx.close()
  }

  titre(`5. Fusion sans geste — ${w}px`)
  {
    const inventory = [1, 2, 3].map(uid => relique(uid, 'oriflamme', 'commun'))
    const { ctx, page, erreurs } = await ouvrir(nav, partie({ inventory }), vp)
    ck(`${w} · le rangement se résume au chargement`, await jusqua(page, () => page.isVisible('.absence')))
    ck(`${w} · le résumé dit la fusion`, (await page.textContent('.absence-text')).includes('Oriflamme : Commun → Rare'))
    ck(`${w} · il se ferme au toucher`, (await page.locator('.absence-close').boundingBox()).height >= 44)
    if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/forge-resume-${w}.png` })
    const st = await save(page)
    ck(`${w} · trois communs deviennent une rare`, st.inventory.length === 1 && st.inventory[0].rarity === 'rare')
    await page.click('.absence-close')
    await ouvrirSac(page)
    await sain(page, erreurs, `${w} · fusion`)
    await ctx.close()
  }

  titre(`5 bis. Fusion d un échange, sac ouvert puis fermé — ${w}px`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, partie({
      equipped: { ...NUS, arme: relique(1, 'lame_rouillee', 'commun') },
      inventory: [relique(2, 'lame_rouillee', 'commun'), relique(3, 'lame_rouillee', 'commun'), relique(4, 'hache_brisee', 'rare')],
    }), vp)
    await ouvrirSac(page)
    await page.locator('.relic-item', { hasText: 'Hache Brisée' }).click()
    ck(`${w} · la fusion se lit dans le sac`, await jusqua(page, () => page.isVisible('.bag-rangement')))
    ck(`${w} · la ligne obtenue s illumine`, await page.locator('.relic-item.fused').count() === 1)
    await capture(page, 'fusionnee', vp)
    await sain(page, erreurs, `${w} · fusion au sac`)
    await ctx.close()
  }

  titre(`5 ter. Boss, fusion et palier de forge — ${w}px`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, partie({
      counts: { paysan: 4000, soldat: 4000, chevalier: 4000, champion: 4000, paladin: 0 },
      currentZone: 6, wave: zoneAt(6).waves, zonesCleared: 5,
      inventory: [relique(2, 'lame_rouillee', 'commun'), relique(3, 'lame_rouillee', 'commun')],
    }), vp)
    await page.evaluate(() => { Math.random = () => 0 })
    ck(`${w} · la transition dit la fusion`, await jusqua(page, () => page.isVisible('.zone-transition-rangement'), { pas: 100, max: 200 }))
    await page.waitForTimeout(450)
    const voies = await page.$$eval('.carrefour-voie', bs => bs.map(b => {
      const r = b.getBoundingClientRect()
      return r.height >= 44 && r.top >= 0 && r.bottom <= innerHeight
    }))
    ck(`${w} · les trois voies restent tapables sans défiler`, voies.length === 3 && voies.every(Boolean), JSON.stringify(voies))
    if (process.env.CAPTURES) {
      await page.waitForTimeout(1500)
      await page.screenshot({ path: `${process.env.CAPTURES}/forge-transition-fusion-${w}.png` })
    }
    await sain(page, erreurs, `${w} · transition`)
    await ctx.close()
  }

  titre(`6. Battre le boss de la zone 6 ouvre le palier 2 — ${w}px`)
  {
    const { ctx, page, erreurs } = await ouvrir(nav, partie({
      counts: { paysan: 4000, soldat: 4000, chevalier: 4000, champion: 4000, paladin: 0 },
      currentZone: 6, wave: zoneAt(6).waves, zonesCleared: 5, treeNodes: ['racine', 'champion'],
      equipped: { ...NUS, arme: relique(1, 'lame_rouillee', 'commun', 5) },
    }), vp)
    ck(`${w} · avant : au maximum pour l instant`, await page.locator(`${arme} .forge-full`).count() === 1)
    ck(`${w} · la transition annonce le palier`, await jusqua(page, () => page.isVisible('.zone-transition-forge'), { pas: 100, max: 200 }))
    ck(`${w} · le panneau s illumine`, await page.locator('.reliques.tier-open').count() === 1)
    ck(`${w} · la relique trouvée montre son icône`, await jusqua(page, () => page.evaluate(() => document.querySelector('.zone-transition-relic img')?.naturalWidth > 0), { pas: 50, max: 30 }))
    if (process.env.CAPTURES) {
      await page.waitForTimeout(1300)
      await page.screenshot({ path: `${process.env.CAPTURES}/forge-palier-${w}.png` })
    }
    const tapables = () => page.$$eval('.carrefour-voie', bs => bs.filter(b => {
      const r = b.getBoundingClientRect()
      return [r.top + 6, r.bottom - 6].every(y => b.contains(document.elementFromPoint(r.left + r.width / 2, y)))
    }).length)
    await jusqua(page, async () => await tapables() === 3, { pas: 100, max: 20 })
    ck(`${w} · les trois voies du carrefour sont tapables sans défiler`, await tapables() === 3, `${await tapables()}/3`)
    const p = await progression(page)
    ck(`${w} · le bouton de forge revient, palier 2`, p.palier === 'Palier 2' && await page.locator(`${arme} .relic-forge`).count() === 1, JSON.stringify(p))
    ck(`${w} · la fête s efface`, await jusqua(page, async () => await page.locator('.reliques.tier-open').count() === 0))
    await sain(page, erreurs, `${w} · palier`)
    await ctx.close()
  }
}

for (const vp of VUES) {
  const w = vp.width
  titre(`7. Le sac dit quoi faire — ${w}px`)
  const { ctx, page, erreurs } = await ouvrir(nav, partie({
    equipped: { ...NUS, arme: relique(1, 'lame_rouillee', 'rare', 3) },
    inventory: [relique(5, 'lame_rouillee', 'commun'), relique(6, 'gantelet_brise', 'rare')],
  }), vp)
  ck(`${w} · le bouton du sac invite pour l emplacement libre`, await invitation(page) === '▲ 1 à équiper', await invitation(page))
  await ouvrirSac(page)
  ck(`${w} · le sac dit qu un toucher équipe`, (await page.locator('.bag-help').allTextContents()).join('').includes('équiper'))
  ck(`${w} · chaque relique est rangée sous son emplacement`,
    await page.locator('.bag-slot[data-slot="arme"] .relic-item').count() === 1 && await page.locator('.bag-slot[data-slot="armure"] .relic-item').count() === 1)
  const verdicts = (await page.locator('.relic-verdict').allTextContents()).join(' ')
  ck(`${w} · et la compare à la relique portée`, verdicts.includes('moins bien') && verdicts.includes('emplacement libre'), verdicts)
  ck(`${w} · la relique portée se voit dans le sac`, await page.locator('.bag-slot[data-slot="arme"] .bag-worn-name').count() === 1
    && await page.isVisible('.bag-slot[data-slot="arme"] .bag-worn'))
  const petits = await tropPetits(page, '.bag-screen, .bag-open')
  ck(`${w} · aucun texte sous 12 px dans le sac`, await page.locator('.bag-screen').count() === 1 && petits.length === 0, petits.join(' | '))
  await capture(page, 'sac', vp)
  const lame = page.locator('.relic-item', { hasText: 'Lame' })
  await lame.click()
  await page.waitForTimeout(1300)
  ck(`${w} · un premier toucher ne range pas une relique forgée`, (await save(page)).equipped.arme.uid === 1
    && await page.locator('.relic-item-confirm').count() === 1)
  if (await page.locator('.relic-item-confirm').count()) {
    await page.locator('.relic-item.armed').click()
    ck(`${w} · le second toucher équipe`, await jusqua(page, async () => (await save(page)).equipped.arme.uid === 5))
  }
  await page.locator('.relic-item', { hasText: 'Gantelet' }).click()
  ck(`${w} · une fois tout équipé au mieux, l invitation reste pour la lame rangée`, await jusqua(page, async () => await invitation(page) === '▲ 1 à équiper'), await invitation(page))
  await sain(page, erreurs, `${w} · sac`)
  await ctx.close()
}

for (const vp of VUES.map(v => ({ ...v, height: v.width < 900 ? 740 : 900 }))) {
  const w = vp.width
  titre(`8. Un gros sac — ${w}px`)
  const ids = Object.keys(RELIQUES)
  const inventory = Array.from({ length: 600 }, (_, i) => relique(10 + i, ids[i % ids.length], 'commun', 0))
  const portees = {
    arme: relique(1, 'epee_pourfendeuse', 'legendaire'), armure: relique(2, 'heaume_tueur_rois', 'legendaire'),
    banniere: relique(3, 'oriflamme', 'legendaire'), amulette: relique(4, 'anneau_corbeau', 'legendaire'),
  }
  const { ctx, page, erreurs } = await ouvrir(nav, partie({ equipped: portees, inventory, treeNodes: BRANCHE('reliques') }), vp)
  ck(`${w} · des centaines de doublons moins bons n invitent à équiper`, await page.locator('.bag-open').count() === 1 && !(await invitation(page)).includes('à équiper'), await invitation(page))
  await ouvrirSac(page)
  ck(`${w} · le titre compte les places en sortes`, (await page.textContent('.bag-places')).startsWith(`${await page.locator('.relic-item').count()} / `), await page.textContent('.bag-places'))
  const filtres = await page.$$eval('.bag-filter', bs => bs.map(b => { const r = b.getBoundingClientRect(); return { h: r.height, dedans: r.left >= 0 && r.right <= innerWidth && b.scrollWidth <= b.clientWidth } }))
  ck(`${w} · les filtres font 44 px et tiennent dans l écran`, filtres.length >= 8 && filtres.every(f => f.h >= 44 && f.dedans), JSON.stringify(filtres))
  const entiere = await page.$eval('.bag-list', l => l.scrollHeight)
  await capture(page, 'sac-plein', vp)
  await page.locator('.bag-filter', { hasText: 'Arme' }).click()
  await page.locator('.bag-filter', { hasText: 'Commun' }).click()
  ck(`${w} · deux filtres réduisent la liste`, await page.locator('.bag-slot').count() === 1 && await page.$eval('.bag-list', l => l.scrollHeight) < entiere / 2)
  await capture(page, 'sac-filtre', vp)
  await page.locator('.bag-filter', { hasText: 'Commun' }).click()
  await page.locator('.bag-filter', { hasText: 'Arme' }).click()
  const fermer = () => page.evaluate(() => {
    const b = document.querySelector('.bag-screen .modal-btn')
    if (!b) return false
    const r = b.getBoundingClientRect()
    return r.bottom <= innerHeight && r.height >= 44 && b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
  })
  ck(`${w} · Fermer reste à l écran`, await fermer())
  const fin = await page.evaluate(() => {
    const liste = document.querySelector('.bag-list')
    if (!liste) return null
    const section = [...liste.querySelectorAll('.bag-slot')].at(-1)
    const carte = [...section.querySelectorAll('.relic-item')].at(-1)
    carte.scrollIntoView({ block: 'end' })
    const cadre = liste.getBoundingClientRect()
    const derniere = carte.getBoundingClientRect()
    const porte = section.querySelector('.bag-worn').getBoundingClientRect()
    return { derniere: derniere.bottom <= cadre.bottom + 1, porte: porte.top >= cadre.top - 1 && porte.bottom <= derniere.top + 1 }
  })
  ck(`${w} · la dernière relique s atteint en défilant`, !!fin?.derniere, JSON.stringify(fin))
  ck(`${w} · la relique portée reste en vue au-dessus des candidates`, !!fin?.porte, JSON.stringify(fin))
  await sain(page, erreurs, `${w} · gros sac`)
  await ctx.close()
}

for (const vp of [...VUES, { width: 320, height: 700, hasTouch: true, isMobile: true }]) {
  const w = vp.width
  titre(`9. Fusion mythique — ${w}px`)
  const inventory = [2, 3, 4].map(uid => relique(uid, 'hache_brisee', 'legendaire', uid === 4 ? 7 : 0)).concat(relique(9, 'oriflamme', 'commun'))
  const etat = partie({ currentZone: 16, deepestEver: 16, zonesUnlocked: 16, equipped: NUS, inventory })
  const photo = async (page, nom) => {
    if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/mythique-${nom}-${w}.png` })
  }
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const calme = reducedMotion === 'reduce'
    const nom = calme ? `${w} mouvement réduit` : `${w}`
    const { ctx, page, erreurs } = await ouvrir(nav, etat, { ...vp, reducedMotion })
    const badge = page.locator('.bag-badge.mythic')
    ck(`${nom} · le bouton du sac annonce la mythique`, await badge.count() === 1 && (await badge.textContent()).includes('Mythique !'))
    const bouton = await page.locator('.bag-open').boundingBox()
    ck(`${nom} · il fait au moins 44 px`, bouton?.height >= 44, `${bouton?.height}`)
    const anime = await page.locator('.bag-open').evaluate(b => getComputedStyle(b).animationName)
    ck(`${nom} · ${calme ? 'il ne bouge pas' : 'il pulse'}`, calme ? anime === 'none' : anime.includes('mythicCall'), anime)
    await ouvrirSac(page)
    const filtres = await page.$$eval('.bag-filter:not(.slot)', bs => bs.map(b => { const r = b.getBoundingClientRect(); return { h: Math.round(r.height), dedans: r.left >= 0 && r.right <= innerWidth && b.scrollWidth <= b.clientWidth } }))
    ck(`${nom} · les filtres de rareté, rang mythique compris, tiennent dans l écran`, filtres.length >= 5 && filtres.every(f => f.h >= 44 && f.dedans), JSON.stringify(filtres))
    const carte = await page.evaluate(() => {
      const c = document.querySelector('.mythic-card'), l = document.querySelector('.bag-list'), b = c?.querySelector('.mythic-fuse')
      if (!c || !b) return null
      const liste = l.getBoundingClientRect(), r = b.getBoundingClientRect(), k = c.getBoundingClientRect()
      return { h: Math.round(r.height), visible: k.top >= liste.top - 1 && r.bottom <= liste.bottom + 1 && r.bottom <= innerHeight, tape: b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) }
    })
    ck(`${nom} · la carte et son bouton de 48 px se voient sans défiler`, !!carte && carte.h >= 48 && carte.visible && carte.tape, JSON.stringify(carte))
    const petits = await tropPetits(page, '.bag-screen')
    ck(`${nom} · aucun texte sous 12 px`, petits.length === 0, petits.join(' | '))
    await sain(page, erreurs, `${nom} · carte`)
    await photo(page, calme ? 'carte-calme' : 'carte')
    if (await page.locator('.mythic-fuse').count()) await page.locator('.mythic-fuse').click()
    ck(`${nom} · la scène se joue`, await page.locator('.mythic-scene').count() === 1)
    await page.waitForTimeout(calme ? 300 : 1900)
    const scene = await page.evaluate(() => {
      const s = document.querySelector('.mythic-scene')
      if (!s) return null
      const mots = [...s.querySelectorAll('.mythic-words > *, .mythic-born .relic-frame')].map(e => e.getBoundingClientRect())
      return {
        dedans: mots.length >= 5 && mots.every(r => r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight),
        opacite: getComputedStyle(s.querySelector('.mythic-words')).opacity,
        sources: [...s.querySelectorAll('.mythic-source')].filter(e => getComputedStyle(e).display !== 'none').length,
        mouvements: s.getAnimations({ subtree: true }).filter(a => a.animationName && a.playState === 'running').length,
      }
    })
    ck(`${nom} · son nom et son pouvoir tiennent dans l écran`, !!scene?.dedans && scene.opacite === '1', JSON.stringify(scene))
    if (calme) ck(`${nom} · rien ne bouge`, scene?.mouvements === 0 && scene?.sources === 0, JSON.stringify(scene))
    else ck(`${nom} · les trois sources convergent`, scene?.sources === 3, JSON.stringify(scene))
    await photo(page, calme ? 'scene-calme' : 'scene')
    ck(`${nom} · elle se referme seule`, await jusqua(page, async () => await page.locator('.mythic-scene').count() === 0))
    const st = await save(page)
    ck(`${nom} · trois légendaires fondues, la mythique au sac à +7`, st.inventory.filter(r => r.rarity === 'legendaire').length === 0 && st.inventory.some(r => r.rarity === 'mythique' && r.level === 7))
    const ligne = page.locator('.relic-item', { hasText: 'Mythique' })
    ck(`${nom} · au sac, la mythique dit sa règle`, await ligne.count() === 1 && (await ligne.textContent()).includes('la moitié de ses forces'))
    await photo(page, calme ? 'sac-calme' : 'sac-mythique')
    if (await ligne.count()) {
      await ligne.click()
      if (await page.locator('.relic-item-confirm').count()) await page.locator('.relic-item.armed').click()
    }
    if (await page.locator('.bag-screen').count()) await page.locator('.bag-screen .modal-btn').click()
    await jusqua(page, async () => await page.locator('.bag-screen').count() === 0)
    const pouvoir = page.locator('.relic-power')
    ck(`${nom} · portée, elle dit son pouvoir au panneau`, await jusqua(page, async () => await pouvoir.count() === 1) && (await pouvoir.textContent()).includes('La plaie ouverte'))
    const cadres = await page.$$eval('.relic-line[data-slot="arme"] .relic-frame', fs => fs.map(f => `${f.getAttribute('class')} ${getComputedStyle(f).borderTopColor}`))
    ck(`${nom} · au panneau, son cadre violet`, cadres.join().includes('rgb(177, 76, 255)'), cadres.join())
    await sain(page, erreurs, `${nom} · portée`)
    if (process.env.CAPTURES && !calme) {
      await page.locator('.reliques').scrollIntoViewIfNeeded()
      await page.waitForTimeout(600)
      await page.locator('.reliques').screenshot({ path: `${process.env.CAPTURES}/mythique-portee-${w}.png` })
    }
    await ctx.close()
  }
}

await nav.close()
bilan()
