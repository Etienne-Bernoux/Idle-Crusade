import { chromium, ouvrir, ck, titre, bilan, SAVE } from './_socle.mjs'

const nav = await chromium.launch({ channel: 'chrome', headless: true })
const CAS = [
  ['save de depart', SAVE()],
  ['save avancee', SAVE({ gold: 5e7, zonesUnlocked: 4, deepestEver: 6, bossKills: 19, wavesTotal: 390, critCount: 95, goldTotal: 9e10, forgeCount: 4 })],
]

for (const [nom, sauvegarde] of CAS) {
  for (const vp of [{ width: 1280, height: 900 }, { width: 375, height: 740 }]) {
    titre(`${nom} — ${vp.width}px`)
    const { ctx, page, erreurs } = await ouvrir(nav, sauvegarde, vp)
    const n = await page.locator('.quest').count()
    ck('une a trois quetes', n >= 1 && n <= 3, String(n))
    const barres = await page.evaluate(() => [...document.querySelectorAll('.quest-bar')].map(b => ({
      valeur: Number(b.getAttribute('aria-valuenow')),
      part: b.firstElementChild.getBoundingClientRect().width / b.getBoundingClientRect().width,
    })))
    ck('chaque quete a sa barre', barres.length === n, `${barres.length} / ${n}`)
    ck('barres entre 0 et 100 %', barres.every(b => b.valeur >= 0 && b.valeur <= 100 && b.part >= 0 && b.part <= 1.01),
      barres.map(b => b.valeur).join(', '))
    const debord = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth - window.innerWidth,
      quetes: [...document.querySelectorAll('.quest')].filter(q => {
        const r = q.getBoundingClientRect()
        return r.left < 0 || r.right > window.innerWidth + 1 || q.scrollWidth > q.clientWidth
      }).length,
    }))
    ck('pas de debordement horizontal', debord.page <= 0 && debord.quetes === 0, JSON.stringify(debord))
    await page.locator('.quest').first().click()
    ck('un toucher ouvre les succes', await page.isVisible('.achievement-grid'))
    ck('aucune erreur console', erreurs.length === 0, erreurs.slice(0, 2).join(' | '))
    await ctx.close()
  }
}

await nav.close()
bilan()
