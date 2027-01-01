import { chromium, ck, titre, bilan, SAVE, ouvrir, save, jusqua } from './_socle.mjs'

const CAPTURES = process.argv[4] ?? null
const VUES = [{ width: 375, height: 812, hasTouch: true, isMobile: true }, { width: 1280, height: 900 }]
const nav = await chromium.launch({ channel: 'chrome', headless: true })

const AUCUNE = { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }
const FAIBLE = { ...AUCUNE, paysan: 1 }
const GRANDE = { paysan: 40000, soldat: 30000, chevalier: 20000, champion: 10000, paladin: 5000 }
const FORTE = { paysan: 4000, soldat: 3000, chevalier: 2000, champion: 1000, paladin: 500 }
const partie = (o = {}) => SAVE({ legendeCount: 1, counts: FAIBLE, autoRecruitOn: false, deepestEver: 20, gold: 0, ...o })
const enHorde = (o = {}) => partie({ wave: 2, horde: { vagues: 8, dorees: [] }, ...o })
const DRAGON_PLEIN = { dragonAchete: true, dragonBoss: 60 }

const badge = async (page) => ((await page.locator('.horde-badge').allTextContents())[0] ?? '').replace(/\s/g, ' ')
const pv = (page) => page.locator('.hp-label').innerText().then(t => t.replace(/\s+/g, ' '))
const progression = (page) => page.locator('.zone-progress').textContent().then(t => t.replace(/\s+/g, ' ').trim())
const etat = async (page) => {
  await page.evaluate(() => window.dispatchEvent(new Event('beforeunload')))
  return save(page)
}
const cliche = async (page, nom, vue) => {
  if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/${nom}-${vue.width}.png` })
}
const gabarit = (page) => page.evaluate(() => ['.combat', '.enemy', '.army'].map(s => Math.round(document.querySelector(s)?.getBoundingClientRect().height ?? 0)).join(' '))
const deborde = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
const recouverts = (page) => page.evaluate(() => {
  const meute = [...document.querySelectorAll('.horde-foe')].map(e => e.getBoundingClientRect())
  const voisins = ['.hp-bar', '.hp-label', '.dps-readout', '.enemy-name', '.enemy-traits', '.zone-progress', '.quest', '.tir-btn', '.combat .dragon', '.army-rank img', '.header-btn', '.actives button']
  return voisins.filter(sel => [...document.querySelectorAll(sel)].some(e => {
    const v = e.getBoundingClientRect()
    return meute.some(m => Math.min(m.right, v.right) > Math.max(m.left, v.left) && Math.min(m.bottom, v.bottom) > Math.max(m.top, v.top))
  }))
})
const horsZone = (page) => page.evaluate(() => {
  const zone = document.querySelector('.combat').getBoundingClientRect()
  return [...document.querySelectorAll('.horde-foe')].filter(e => {
    const r = e.getBoundingClientRect()
    return r.left < zone.left || r.right > zone.right
  }).length
})
const suivre = (page) => page.evaluate(() => {
  window.__horde = { badges: [], vues: 0, max: 0, debut: null, fin: null }
  const lire = () => {
    const el = document.querySelector('.horde-badge')
    const meute = document.querySelector('.horde-pack')
    const visible = el && meute && !meute.classList.contains('away')
    if (visible) {
      window.__horde.debut ??= performance.now()
      if (!window.__horde.badges.includes(el.textContent)) window.__horde.badges.push(el.textContent)
      window.__horde.max = Math.max(window.__horde.max, document.querySelectorAll('.horde-foe').length + 1)
    } else if (window.__horde.debut && !window.__horde.fin) window.__horde.fin = performance.now()
    requestAnimationFrame(lire)
  }
  lire()
})

for (const vue of VUES) {
  titre(`1. ${vue.width} : la Horde à l'écran, sans rien déplacer ni couvrir`)
  for (const [libelle, armee, lieu] of [['petite armée', FAIBLE, { currentZone: 11, zonesUnlocked: 11, zonesCleared: 10 }], ['grande armée', GRANDE, { currentZone: 26, zonesUnlocked: 26, zonesCleared: 25, deepestEver: 26 }]]) {
  const gabarits = []
  for (const [nom, sauvegarde] of [['avant', partie({ wave: 2, counts: armee, ...lieu, ...DRAGON_PLEIN })], ['pendant', enHorde({ counts: armee, ...lieu, ...DRAGON_PLEIN })]]) {
    const { ctx, page, erreurs } = await ouvrir(nav, sauvegarde, vue)
    await page.locator('.combat').scrollIntoViewIfNeeded()
    await page.waitForTimeout(900)
    gabarits.push(await gabarit(page))
    await cliche(page, armee === FAIBLE ? nom : `${nom}-grande`, vue)
    ck(`${nom} : pas de débordement horizontal`, (await deborde(page)) <= 0)
    if (nom === 'avant') {
      ck('pas de Horde sur une vague ordinaire', (await badge(page)) === '' && (await page.locator('.horde-foe').count()) === 0)
    } else {
      ck('le badge dit HORDE ×8', (await badge(page)) === 'HORDE ×8', await badge(page))
      ck('cinq ennemis dessinés', (await page.locator('.horde-foe').count()) === 4)
      ck('une seule barre de vie', (await page.locator('.hp-bar').count()) === 1)
      ck('la progression annonce les vagues réunies puis le boss', (await progression(page)) === 'Vagues 2 à 9 / 10 · puis le boss', await progression(page))
      const couverts = await recouverts(page)
      ck('la meute ne couvre rien', couverts.length === 0, couverts.join(', '))
      ck('la meute reste dans la zone de combat', (await horsZone(page)) === 0)
      const nom = await page.locator('.enemy-name').boundingBox()
      const etiquette = await page.locator('.horde-badge').boundingBox({ timeout: 1000 }).catch(() => null)
      ck('le badge est posé juste au-dessus du nom', !!etiquette && Math.abs(etiquette.y + etiquette.height - nom.y) <= 2 && etiquette.x >= 0 && etiquette.x + etiquette.width <= vue.width)
    }
    ck(`${nom} : aucune erreur console`, erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }
  ck(`${libelle} : mêmes hauteurs du combat, de l'ennemi et de l'armée`, gabarits[0] === gabarits[1], gabarits.join(' | '))
  }

  titre(`2. ${vue.width} : elle se déclenche seule après la première Légende`)
  const fins = []
  for (const legendeCount of [0, 1]) {
    const { ctx, page, erreurs } = await ouvrir(nav, partie({ legendeCount, counts: FORTE }), vue)
    await page.locator('.combat').scrollIntoViewIfNeeded()
    await suivre(page)
    if (legendeCount && await jusqua(page, async () => (await badge(page)) !== '', { pas: 50, max: 100 })) {
      await page.waitForTimeout(550)
      await cliche(page, 'declenchee', vue)
    }
    const boss = await jusqua(page, async () => (await progression(page)).includes('BOSS'), { pas: 40, max: 400 })
    if (legendeCount) await cliche(page, 'apres', vue)
    const vu = await page.evaluate(() => window.__horde)
    const s = await etat(page)
    fins.push(s)
    ck(`${legendeCount} Légende : la zone arrive au boss`, boss)
    if (!legendeCount) {
      ck('aucune Horde avant la première Légende', vu.badges.length === 0)
    } else {
      ck('la Horde de 8 arrive après le premier ennemi écrasé', vu.badges.join() === 'HORDE ×8', vu.badges.join())
      ck('cinq ennemis à l\'écran', vu.max === 5, String(vu.max))
      ck('elle reste visible au moins 0,8 s', vu.fin - vu.debut >= 800, `${Math.round(vu.fin - vu.debut)} ms`)
      ck('le boss est seul ensuite', (await badge(page)) === '' && (await page.locator('.horde-foe').count()) === 0)
    }
    ck(`${legendeCount} Légende : 9 vagues comptées au boss`, s.wavesTotal === 9 && s.wavesCleared === 9, `${s.wavesTotal}`)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }
  ck('la Horde paie l\'or des vagues une à une', Math.abs(fins[1].gold - fins[0].gold) <= fins[0].gold * 0.02, `${fins[0].gold} / ${fins[1].gold}`)

  titre(`3. ${vue.width} : une Horde entamée reprend où elle en était`)
  {
    const premier = await ouvrir(nav, enHorde(), vue)
    const neuve = await etat(premier.page)
    await premier.page.waitForTimeout(2600)
    const s = await etat(premier.page)
    await premier.ctx.close()
    const { ctx, page, erreurs } = await ouvrir(nav, s, vue)
    const reprise = await etat(page)
    ck('elle était entamée', s.enemyHp > 0 && s.enemyHp < neuve.enemyHp, `${neuve.enemyHp} puis ${s.enemyHp}`)
    ck('le badge revient', (await badge(page)) === 'HORDE ×8', await badge(page))
    ck('sa vie revient', reprise.enemyHp <= s.enemyHp && reprise.enemyHp >= s.enemyHp - (neuve.enemyHp - s.enemyHp), `${s.enemyHp} puis ${reprise.enemyHp}`)
    ck('même meute', reprise.mobIdx === s.mobIdx && reprise.enemyName === s.enemyName)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }
}

for (const vue of VUES) {
  for (const [dorees, meneur, places] of [[[0, 2], true, [1]], [[3], false, [2]]]) {
    titre(`3 bis. ${vue.width} : vagues dorées ${dorees.join(' et ')}`)
    const { ctx, page, erreurs } = await ouvrir(nav, enHorde({ treeNodes: ['racine', 'fortune-tronc1'], horde: { vagues: 8, dorees } }), vue)
    await page.locator('.combat').scrollIntoViewIfNeeded()
    await page.waitForTimeout(900)
    await cliche(page, `dorees-${dorees.join('')}`, vue)
    ck('le meneur est doré seulement si sa vague l\'est', (await page.locator('.enemy-sprite.golden').count()) === (meneur ? 1 : 0))
    ck('l\'étiquette ×3 suit le meneur', (await page.locator('.wonder-foe .price').allTextContents()).join().includes('×3') === meneur)
    const halos = await page.evaluate(() => [...document.querySelectorAll('.horde-foe.doree')].map(e => Number(e.className.match(/place-(\d)/)[1])))
    ck('les compagnons dorés sont ceux des vagues tirées', halos.join() === places.join(), `${halos.join()} contre ${places.join()}`)
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }
}

titre('4. le rattrapage forme et abat la Horde')
{
  const { ctx, page, erreurs } = await ouvrir(nav, partie({ counts: FORTE }))
  await page.clock.install()
  await page.clock.pauseAt(Date.now() + 500)
  await page.reload()
  await page.waitForSelector('.game')
  await page.clock.fastForward(2 * 800 + 100)
  const s = await etat(page)
  ck('deux battements rattrapés : les 9 vagues sont tombées, le boss attend', s.wavesTotal === 9 && s.wave === 10, `${s.wavesTotal} vagues, vague ${s.wave}`)
  ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
  await ctx.close()
}

titre('5. sous le sablier, le verre vaut 12 s par vague réunie')
{
  const restes = []
  for (const sauvegarde of [partie, enHorde]) {
    const { ctx, page, erreurs } = await ouvrir(nav, sauvegarde({ currentZone: 16, zonesUnlocked: 16, zonesCleared: 15, wave: 2 }))
    await page.waitForTimeout(3000)
    restes.push(await page.locator('.sablier-barre span').evaluate(el => parseFloat(el.style.width)))
    ck('aucune erreur console', erreurs.length === 0, erreurs[0] ?? '')
    await ctx.close()
  }
  ck('au bout de 3 s le verre d\'un ennemi seul a bien coulé', restes[0] < 85, `${Math.round(restes[0])} %`)
  ck('celui de la Horde de 8 à peine', restes[1] > 92, `${Math.round(restes[1])} %`)
}

await nav.close()
bilan()
