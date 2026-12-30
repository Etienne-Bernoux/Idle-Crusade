<script>
  import { onMount } from 'svelte'
  import { fade } from 'svelte/transition'
  import Fleche from './Fleche.svelte'
  import { formatNumber, formatMult } from '../lib/format.js'
  import { armyRanks } from '../lib/army.js'
  import { MANCHE_MS, DECOMPTE_MS, DERNIERE_VOLEE_MS, SCORE_PLEIN, MULT_MIN, MULT_MAX, BONUS_MS,
    mancheNeuve, mancheAvance, ciblesVisibles, decocher, multDuScore, etoilesDuTir, multDeSerie } from '../lib/tir.js'

  const VOL_MS = 130
  const CHUTE_MS = 620
  const POP_MS = 850
  const FIN_MS = 3400
  const GARDE_MS = 700
  const PAS_MAX_MS = 100
  const PLANTEES_MAX = 10
  const TRAITS_BANDEAU = 8
  const PALIERS = [MULT_MIN, 1.5, 1.8].map(m => 100 * (m - MULT_MIN) / (MULT_MAX - MULT_MIN))
  const ECLATS = [0, 45, 90, 135, 180, 225, 270, 315]

  export let depart
  export let options
  export let record
  export let enemy
  export let hpPercent
  export let touche = false
  export let decor
  export let counts
  export let troops
  export let order
  export let montures
  export let onSon
  export let onPause
  export let onFini
  export let onRetour

  let manche = depart
  let champ = { w: 0, h: 0 }
  let champEl
  let actif = true
  let suivant = 0
  let chutes = []
  let plantees = []
  let pops = []
  let annonce = null
  let visee = -90
  let bande = 0
  let garde = false
  let bilan = null
  const minuteurs = new Set()

  $: cibles = champ.w ? ciblesVisibles(manche, champ) : []
  $: chrono = 1 - manche.t / MANCHE_MS
  $: presse = manche.t >= DERNIERE_VOLEE_MS && !manche.finie
  $: mult = multDuScore(manche.score)
  $: etoiles = etoilesDuTir(mult)
  $: multSerie = multDeSerie(manche.serie)
  $: chiffre = Math.ceil(manche.decompte / (DECOMPTE_MS / 3))
  $: aide = manche.decompte <= 0 && manche.tirs === 0 && manche.t > 1200 && !manche.finie
  $: rangs = armyRanks(counts, order).flatMap(r => Array.from({ length: r.figures }, () => r.id)).slice(0, TRAITS_BANDEAU)

  function plusTard(fn, ms) {
    const id = setTimeout(() => {
      minuteurs.delete(id)
      fn()
    }, ms)
    minuteurs.add(id)
  }

  function calme() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  function secouer(force) {
    if (calme()) return
    champEl?.animate(
      [{ transform: 'none' }, { transform: `translate(${force}px, ${-force}px)` }, { transform: `translate(${-force}px, ${force / 2}px)` }, { transform: 'none' }],
      { duration: 160 },
    )
  }

  function volDepuisArc(node, { x, y, angle }) {
    const dx = champ.w / 2 - x
    const dy = champ.h - 86 - y
    return {
      duration: VOL_MS,
      css: (t, u) => `transform: translate(${dx * u}px, ${dy * u}px) rotate(${angle}deg) scale(${1 + 0.7 * u})`,
    }
  }

  function annoncer(texte) {
    const id = suivant++
    annonce = { id, texte }
    plusTard(() => { if (annonce?.id === id) annonce = null }, 1000)
  }

  function viser(evenement) {
    const cadre = champEl.getBoundingClientRect()
    const point = { x: evenement.clientX - cadre.left, y: evenement.clientY - cadre.top }
    visee = Math.atan2(point.y - (champ.h - 86), point.x - champ.w / 2) * 180 / Math.PI
    return point
  }

  function tirer(evenement) {
    if (!actif || manche.finie) return
    const point = viser(evenement)
    const { manche: suite, tir } = decocher(manche, point, champ)
    if (!tir) return
    const palierAvant = etoilesDuTir(multDuScore(manche.score))
    const serieAvant = multDeSerie(manche.serie)
    manche = suite
    onSon('arc')
    if (!calme()) bande += 1
    const id = suivant++
    if (!tir.zone) {
      plantees = [...plantees, { id, ...point, angle: visee }].slice(-PLANTEES_MAX)
      return
    }
    const doree = tir.cible.taille === 'doree'
    chutes = [...chutes, { id, cible: tir.cible, x: point.x, y: point.y, angle: visee, fichee: false }]
    plusTard(() => {
      chutes = chutes.map(c => c.id === id ? { ...c, fichee: true } : c)
      pops = [...pops, { id, x: point.x, y: point.y, genre: doree ? 'doree' : tir.zone, points: tir.points }]
      secouer(doree ? 9 : tir.zone === 'mouche' ? 5 : 2)
      onSon(doree ? 'legendaire' : tir.zone === 'mouche' ? 'mouche' : 'cible')
      if (etoilesDuTir(multDuScore(suite.score)) > palierAvant) onSon('relique')
      if (tir.mult > serieAvant) annoncer(`Série ! Points ×${tir.mult}`)
    }, VOL_MS)
    plusTard(() => chutes = chutes.filter(c => c.id !== id), VOL_MS + CHUTE_MS)
    plusTard(() => pops = pops.filter(p => p.id !== id), VOL_MS + POP_MS)
  }

  function conclure() {
    const fin = { mult, etoiles, score: manche.score, bat: manche.score > record, record }
    bilan = fin
    garde = true
    onFini(manche)
    onSon(manche.score ? 'prestige' : 'mobMort')
    plusTard(() => garde = false, GARDE_MS)
    plusTard(() => { if (bilan === fin) revenir() }, FIN_MS)
  }

  function revenir() {
    if (actif && !garde) onRetour()
  }

  function quitter() {
    if (actif) onRetour()
  }

  function rejouer() {
    if (!actif || garde) return
    bilan = null
    plantees = []
    manche = mancheNeuve(Math.floor(Math.random() * 2 ** 32), options)
  }

  function fermer() {
    actif = false
    onPause(manche)
  }

  onMount(() => {
    let avant = performance.now()
    let image = requestAnimationFrame(function battre(maintenant) {
      if (!actif) return
      const dt = Math.min(PAS_MAX_MS, maintenant - avant)
      avant = maintenant
      if (dt > 0 && !manche.finie) {
        const t = manche.t
        manche = mancheAvance(manche, dt)
        if (t < DERNIERE_VOLEE_MS && manche.t >= DERNIERE_VOLEE_MS) {
          annoncer('Dernière volée !')
          onSon('telegraphe')
        }
        if (manche.finie) conclure()
      }
      image = requestAnimationFrame(battre)
    })
    return () => {
      cancelAnimationFrame(image)
      minuteurs.forEach(clearTimeout)
    }
  })
</script>

<svelte:window on:keydown={e => e.key === 'Escape' && quitter()} />

<div class="pas-de-tir" class:presse in:fade={{ duration: 180 }} out:fade={{ duration: 450 }} on:outrostart={fermer}>
  <button class="bandeau" style:--decor={decor} on:click={quitter} aria-label="Revenir au combat">
    <span class="retour">⬅ Combat</span>
    <span class="bandeau-armee">
      {#each rangs as id, i (i)}<img src={troops[id].spriteUrl} alt="" />{/each}
    </span>
    <span class="bandeau-ennemi">
      <span class="bandeau-sprite" class:touche>
        {#if enemy.spriteUrl}<img src={enemy.spriteUrl} alt="" />{:else}{enemy.sprite}{/if}
      </span>
      <span class="bandeau-nom">{enemy.name}</span>
      <span class="bandeau-pv"><span class="bandeau-pv-reste" style:width="{hpPercent}%"></span></span>
    </span>
  </button>

  <div class="tableau">
    <div class="chrono" role="timer" aria-label="Temps restant">
      <span class="chrono-reste" style:width="{chrono * 100}%"></span>
      <span class="chrono-texte">⏱ {Math.ceil((MANCHE_MS - manche.t) / 1000)} s</span>
    </div>
    <div class="jauge">
      <div class="jauge-barre"><span class="jauge-reste" style:width="{Math.min(100, 100 * manche.score / SCORE_PLEIN)}%"></span></div>
      {#each PALIERS as p, i (i)}
        <span class="jauge-etoile" class:gagnee={etoiles > i} style:left="{i ? p : 2}%">★</span>
      {/each}
    </div>
    <div class="gain" class:nul={mult === 1}>{#key mult}<span class="gain-mult">×{formatMult(mult)}</span>{/key}</div>
  </div>

  <div class="terrain">
  <span class="collines"></span>
  <span class="palissade"></span>
  <button class="champ" bind:this={champEl} bind:clientWidth={champ.w} bind:clientHeight={champ.h}
    on:pointerdown|preventDefault={tirer} on:pointermove={viser} aria-label="Tirer une flèche">
    {#each plantees as f (f.id)}
      <span class="fleche perdue" style:left="{f.x}px" style:top="{f.y}px" style:transform="rotate({f.angle}deg)" in:volDepuisArc|local={f}><Fleche /></span>
    {/each}

    {#each cibles as c (c.id)}
      <span class="cible {c.taille} {c.mode}" class:lune={c.lune} class:gros={c.gros} data-cible={c.id} style:left="{c.place.x}px" style:top="{c.place.y}px" style:--r="{c.place.r}px" style:--leve={c.place.leve}>
        {#if c.mode === 'glisse' && c.taille !== 'doree'}<img class="porteur" src={montures[c.id % montures.length]} alt="" />{/if}
        <span class="disque"></span>
      </span>
    {/each}

    {#each chutes as c (c.id)}
      <span class="cible {c.cible.taille} {c.cible.mode}" class:lune={c.cible.lune} class:gros={c.cible.gros} class:fichee={c.fichee} style:left="{c.cible.place.x}px" style:top="{c.cible.place.y}px" style:--r="{c.cible.place.r}px" style:--leve="1">
        {#if c.cible.mode === 'glisse' && c.cible.taille !== 'doree'}<img class="porteur" src={montures[c.cible.id % montures.length]} alt="" />{/if}
        <span class="tombant">
          <span class="disque"></span>
          <span class="fleche" style:left="{c.x - c.cible.place.x}px" style:top="{c.y - c.cible.place.y}px" style:transform="rotate({c.angle}deg)" in:volDepuisArc|local={c}><Fleche /></span>
        </span>
      </span>
    {/each}

    {#each pops as p (p.id)}
      <span class="impact {p.genre}" style:left="{p.x}px" style:top="{p.y}px">
        <span class="onde"></span>
        {#each ECLATS as a (a)}<span class="eclat" style:--a="{a}deg"></span>{/each}
        <span class="points">{p.genre === 'mouche' ? '🎯 ' : ''}+{formatNumber(p.points)}</span>
      </span>
    {/each}

    {#if manche.serie >= 3}
      {#key manche.serie}<span class="serie" class:feu={multSerie >= 3}>🔥 ×{multSerie}</span>{/key}
    {/if}

    <span class="arc" style:transform="translateX(-50%) rotate({visee + 90}deg)">
      {#key bande}
        <svg viewBox="0 0 160 90" class:detend={bande > 0}>
          <path class="corde" d="M12 62L80 84L148 62" fill="none" stroke="#f2ead6" stroke-width="2" />
          <path d="M12 62C30 18 62 26 80 14C98 26 130 18 148 62" fill="none" stroke="#4a2a12" stroke-width="11" stroke-linecap="round" />
          <path d="M12 62C30 18 62 26 80 14C98 26 130 18 148 62" fill="none" stroke="#b8763a" stroke-width="6" stroke-linecap="round" />
          <g class="encochee">
            <path d="M80 84V0" stroke="#f0d9a4" stroke-width="4" />
            <path d="M74 6L80-10 86 6z" fill="#eef2f6" stroke="#4a545e" />
            <path d="M74 88l0-10 6-5 6 5 0 10-6-5z" fill="#e14b4b" />
          </g>
        </svg>
      {/key}
    </span>

    {#if aide}
      <span class="main" style:left="50%" style:top="{0.36 * champ.h + 14}px">👆</span>
    {/if}
    {#if chiffre > 0}
      {#key chiffre}<span class="decompte">{chiffre}</span>{/key}
    {/if}
    {#if annonce}
      {#key annonce.id}<span class="annonce">{annonce.texte}</span>{/key}
    {/if}
  </button>
  </div>

  {#if bilan}
    <div class="bilan" class:rate={bilan.mult === 1} in:fade={{ duration: 160 }}>
      {#if bilan.mult > 1}
        <div class="bilan-etoiles" aria-label="{bilan.etoiles} étoiles sur 3">
          {#each [1, 2, 3] as n (n)}<span class:gagnee={bilan.etoiles >= n} style:--n={n}>★</span>{/each}
        </div>
        <div class="bilan-mult">×{formatMult(bilan.mult)}</div>
        <div class="bilan-texte">Ton armée frappe plus fort pendant {BONUS_MS / 1000} s</div>
        <div class="bilan-score">
          {formatNumber(bilan.score)} points
          {#if bilan.bat}<span class="bilan-record">🏆 Record !</span>{:else}<span class="bilan-ancien">record {formatNumber(bilan.record)}</span>{/if}
        </div>
        <button class="bilan-btn" on:click={revenir}>⚔️ Au combat !<span class="bilan-reste" style:animation-duration="{FIN_MS}ms"></span></button>
      {:else}
        <div class="bilan-mult">🎯</div>
        <div class="bilan-texte">Aucune cible touchée. Vise le centre !</div>
        <button class="bilan-btn" on:click={rejouer}>🏹 Rejouer<span class="bilan-reste" style:animation-duration="{FIN_MS}ms"></span></button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .pas-de-tir {
    position: fixed;
    inset: 0;
    z-index: 65;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #14100b;
    user-select: none;
    -webkit-user-select: none;
    touch-action: none;
  }
  .bandeau {
    position: relative;
    flex: none;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 14px;
    height: clamp(104px, 19vh, 150px);
    padding: 0 12px 8px;
    border: 0;
    border-bottom: 3px solid var(--gold);
    background: linear-gradient(rgba(10, 6, 4, 0.3), rgba(10, 6, 4, 0.55)), var(--decor) center / cover no-repeat, #1f1812;
    color: var(--parchment);
    cursor: pointer;
  }
  .bandeau:focus-visible { outline: 3px solid #fff; outline-offset: -4px; }
  .retour {
    position: absolute;
    top: 8px;
    left: 8px;
    padding: 6px 12px;
    border: 1px solid var(--gold);
    border-radius: 16px;
    background: rgba(20, 12, 6, 0.88);
    font-family: 'Cinzel', serif;
    font-size: 0.95rem;
    font-weight: 600;
  }
  .bandeau-armee { display: flex; justify-content: flex-end; flex: 1 1 0; min-width: 0; padding-bottom: 4px; }
  .bandeau-armee img { width: 38px; height: 38px; margin-left: -12px; image-rendering: pixelated; filter: drop-shadow(0 2px 2px #000); }
  .bandeau-ennemi { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 3px; }
  .bandeau-sprite { font-size: 2.6rem; line-height: 1; filter: drop-shadow(0 3px 5px #000); }
  .bandeau-sprite img { display: block; width: auto; height: clamp(48px, 10vh, 84px); image-rendering: pixelated; }
  .bandeau-sprite.touche { animation: recul 0.2s; }
  @keyframes recul { 40% { transform: translateX(9px) rotate(5deg); } }
  .bandeau-nom { font-family: 'Cinzel', serif; font-size: 0.8rem; color: #ff8d9e; text-shadow: 0 1px 2px #000, 0 0 6px #000; white-space: nowrap; }
  .bandeau-pv { width: 100%; max-width: 220px; height: 9px; border: 1px solid #000; background: #120b08; }
  .bandeau-pv-reste { display: block; height: 100%; background: var(--blood-bright); transition: width 0.25s; }

  .tableau {
    flex: none;
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 4px 12px;
    align-items: center;
    width: 100%;
    max-width: 760px;
    margin: 0 auto;
    padding: 8px 12px 10px;
    color: var(--parchment);
  }
  .chrono { position: relative; height: 20px; border-radius: 10px; overflow: hidden; background: #000; }
  .chrono-reste { position: absolute; inset: 0 auto 0 0; background: linear-gradient(#8fd0ff, #3b82c4); }
  .presse .chrono-reste { background: linear-gradient(#ff9d7a, #d8321f); }
  .presse .chrono { animation: urgence 0.45s ease-in-out infinite; }
  @keyframes urgence { 50% { box-shadow: 0 0 0 3px rgba(255, 90, 50, 0.65); } }
  .chrono-texte { position: relative; display: block; text-align: center; line-height: 20px; font-size: 0.85rem; font-weight: 700; color: #fff; text-shadow: 0 1px 2px #000; }
  .jauge { position: relative; height: 24px; grid-column: 1; }
  .jauge-barre { position: absolute; inset: 7px 0; border-radius: 6px; overflow: hidden; background: #3a2d1c; }
  .jauge-reste { display: block; height: 100%; background: linear-gradient(90deg, #d4af37, #fff0a0); transition: width 0.2s; }
  .jauge-etoile { position: absolute; top: -3px; margin-left: -11px; width: 22px; text-align: center; font-size: 1.35rem; line-height: 30px; color: #6b5a3c; text-shadow: 0 0 3px #000, 0 1px 2px #000; }
  .jauge-etoile:first-of-type { margin-left: 0; }
  .jauge-etoile.gagnee { color: #ffe05c; animation: gagne 0.45s cubic-bezier(0.3, 1.8, 0.5, 1); }
  @keyframes gagne { 0% { transform: scale(2.4); } }
  .gain { grid-column: 2; grid-row: 1 / span 2; min-width: 74px; text-align: center; font-family: 'Cinzel', serif; font-size: 1.8rem; font-weight: 700; color: #ffe05c; text-shadow: 0 0 12px rgba(255, 200, 60, 0.6); }
  .gain.nul { color: var(--parchment-dim); text-shadow: none; }
  .gain-mult { display: inline-block; animation: gagne 0.3s; }

  .terrain {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    background: linear-gradient(#7fc4ee 0%, #cfeaf5 46%, #f6e3b0 60%);
    transition: filter 0.4s;
  }
  .champ {
    position: relative;
    display: block;
    width: 100%;
    max-width: 760px;
    height: 100%;
    margin: 0 auto;
    padding: 0;
    border: 0;
    overflow: hidden;
    background: none;
    font: inherit;
    cursor: crosshair;
    touch-action: none;
    -webkit-tap-highlight-color: transparent;
  }
  .champ:focus { outline: none; }
  .champ > * { pointer-events: none; }
  .presse .terrain { filter: sepia(0.35) saturate(1.5) hue-rotate(-12deg); }
  .collines, .palissade { position: absolute; left: 0; right: 0; }
  .collines {
    top: 46%;
    bottom: 0;
    background:
      radial-gradient(90% 60% at 18% 40%, #6fa04a 0 60%, transparent 61%),
      radial-gradient(80% 60% at 88% 46%, #5d8f40 0 60%, transparent 61%),
      linear-gradient(transparent 30%, #4d7d36 31%, #38602a);
  }
  .palissade {
    bottom: 0;
    height: 24%;
    background:
      linear-gradient(#5b3a1c, #5b3a1c) 0 26% / 100% 8px no-repeat,
      linear-gradient(#5b3a1c, #5b3a1c) 0 72% / 100% 8px no-repeat,
      repeating-linear-gradient(90deg, #8d6033 0 22px, #6f4925 22px 25px, #7d542b 25px 46px, #5f3d1f 46px 50px);
    clip-path: polygon(0 8%, 3% 0, 6% 8%, 9% 0, 12% 8%, 15% 0, 18% 8%, 21% 0, 24% 8%, 27% 0, 30% 8%, 33% 0, 36% 8%, 39% 0, 42% 8%, 45% 0, 48% 8%, 51% 0, 54% 8%, 57% 0, 60% 8%, 63% 0, 66% 8%, 69% 0, 72% 8%, 75% 0, 78% 8%, 81% 0, 84% 8%, 87% 0, 90% 8%, 93% 0, 96% 8%, 100% 0, 100% 100%, 0 100%);
  }

  .cible { position: absolute; width: 0; height: 0; }
  .disque {
    position: absolute;
    left: calc(-1 * var(--r));
    top: calc(-1 * var(--r));
    width: calc(2 * var(--r));
    height: calc(2 * var(--r));
    border-radius: 50%;
    border: 3px solid #6b431d;
    background: radial-gradient(circle, #ffd21f 0 31%, #7a1010 31% 33%, #e03434 33% 65%, #7a1010 65% 67%, #fdf6e3 67% 88%, #d8bd86 88%);
    box-shadow: 0 5px 10px rgba(0, 0, 0, 0.4);
    transform: scaleY(var(--leve));
    transform-origin: 50% 100%;
  }
  .surgit::before {
    content: '';
    position: absolute;
    left: -5px;
    top: 0;
    width: 10px;
    height: calc(var(--r) * 1.9 * var(--leve));
    background: linear-gradient(90deg, #8d6033, #5b3a1c);
  }
  .porteur {
    position: absolute;
    left: calc(-0.85 * var(--r));
    top: calc(-1.85 * var(--r));
    width: calc(1.7 * var(--r));
    height: calc(1.7 * var(--r));
    object-fit: contain;
    image-rendering: pixelated;
    filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.5));
    animation: sautille 0.5s ease-in-out infinite;
  }
  @keyframes sautille { 50% { transform: translateY(-5px); } }
  .doree { z-index: 2; }
  .doree .disque {
    border-color: #fff3b0;
    background: radial-gradient(circle, #fff 0 24%, #ffd21f 25% 55%, #f0a500 56% 70%, #ffe680 71%);
    box-shadow: 0 0 26px 9px rgba(255, 220, 70, 0.95);
  }
  .doree::after {
    content: '✨';
    position: absolute;
    left: calc(0.55 * var(--r));
    top: calc(-1.45 * var(--r));
    font-size: 1.5rem;
    animation: sautille 0.3s infinite;
  }
  .gros .disque {
    border-color: #dfe6f5;
    box-shadow: 0 0 0 4px #9fabc4, 0 0 0 6px #fff, 0 5px 12px rgba(0, 0, 0, 0.4);
  }
  .doree.lune .disque {
    border-color: #fff;
    box-shadow: 0 0 0 5px #dfe6f5, 0 0 30px 14px rgba(150, 175, 255, 0.95);
  }
  .doree.lune::after { content: '🌙'; }
  .tombant { position: absolute; left: 0; top: 0; }
  .fichee .tombant { animation: bascule 620ms cubic-bezier(0.4, 0, 0.9, 0.6) forwards; }
  .fichee.surgit::before { opacity: 0; }
  .fichee .porteur { animation: envole 620ms ease-in forwards; }
  @keyframes bascule {
    0% { transform: scale(1.22); }
    16% { transform: scale(0.92) rotate(-7deg); }
    30% { transform: scale(1) rotate(5deg); opacity: 1; }
    100% { transform: translateY(260px) rotate(65deg) scale(0.8); opacity: 0; }
  }
  @keyframes envole {
    30% { transform: translateY(-26px) rotate(-14deg); opacity: 1; }
    100% { transform: translateY(-150px) rotate(320deg) scale(0.4); opacity: 0; }
  }

  .fleche { position: absolute; width: 58px; margin: -6px 0 0 -58px; transform-origin: 100% 50%; z-index: 3; }
  .perdue { opacity: 0.8; width: 46px; margin-left: -46px; }

  .impact { position: absolute; z-index: 5; }
  .onde {
    position: absolute;
    left: -46px;
    top: -46px;
    width: 92px;
    height: 92px;
    border-radius: 50%;
    border: 5px solid #fff;
    animation: onde 380ms ease-out forwards;
  }
  .eclat { position: absolute; width: 9px; height: 9px; margin: -4px; border-radius: 2px; background: #d8a24a; animation: eclat 480ms ease-out forwards; }
  .mouche .eclat { background: #ff5a3c; }
  .doree .eclat { background: #ffe05c; width: 14px; height: 14px; box-shadow: 0 0 8px #ffd21f; --d: 118px; }
  .doree .onde { border-color: #ffe05c; animation-duration: 600ms; }
  @keyframes onde { 0% { transform: scale(0.2); } 100% { transform: scale(1.25); opacity: 0; } }
  @keyframes eclat {
    0% { transform: rotate(var(--a)) translateX(6px); }
    100% { transform: rotate(var(--a)) translateX(var(--d, 66px)) scale(0.2); opacity: 0; }
  }
  .points {
    position: absolute;
    left: 0;
    top: 0;
    transform: translate(-50%, -50%);
    font-family: 'Cinzel', serif;
    font-weight: 700;
    font-size: 1.5rem;
    white-space: nowrap;
    color: #fff;
    text-shadow: 0 2px 0 #3a1c08, 0 0 6px #000, 0 0 2px #000;
    animation: monte 850ms ease-out forwards;
  }
  .anneau .points { font-size: 1.8rem; color: #ffd9a0; }
  .mouche .points { font-size: 2.2rem; color: #ffe05c; }
  .doree .points { font-size: 2.8rem; color: #ffe05c; }
  @keyframes monte {
    0% { transform: translate(-50%, -50%) scale(0.4); }
    18% { transform: translate(-50%, -110%) scale(1.2); }
    30% { transform: translate(-50%, -115%) scale(1); opacity: 1; }
    100% { transform: translate(-50%, -230%); opacity: 0; }
  }

  .serie {
    position: absolute;
    left: 12px;
    bottom: 14px;
    z-index: 4;
    font-family: 'Cinzel', serif;
    font-size: 1.8rem;
    font-weight: 700;
    color: #ffd84a;
    text-shadow: 0 2px 3px #000, 0 0 8px #000;
    animation: gagne 0.25s;
  }
  .serie.feu { font-size: 2.4rem; color: #ff8a2b; }
  .arc { position: absolute; left: 50%; bottom: 40px; z-index: 4; width: 150px; transform-origin: 50% 70%; filter: drop-shadow(0 4px 5px rgba(0, 0, 0, 0.6)); }
  .arc svg { display: block; width: 100%; overflow: visible; }
  .detend .encochee { animation: encoche 220ms ease-out; }
  .detend .corde { animation: vibre 160ms linear; }
  @keyframes encoche { 0%, 45% { opacity: 0; transform: translateY(26px); } }
  @keyframes vibre { 25% { transform: translateY(-9px); } 60% { transform: translateY(4px); } }

  .main { position: absolute; z-index: 6; font-size: 3rem; animation: tape 0.8s ease-in-out infinite; }
  @keyframes tape { 50% { transform: translateY(-16px) scale(0.88); } }
  .decompte, .annonce {
    position: absolute;
    left: 0;
    right: 0;
    z-index: 6;
    text-align: center;
    font-family: 'Cinzel', serif;
    font-weight: 700;
    color: #fff;
    text-shadow: 0 3px 0 #5b3a1c, 0 0 12px #000, 0 0 3px #000;
  }
  .decompte { top: 52%; font-size: 6rem; line-height: 1; animation: chiffre 500ms ease-out; }
  @keyframes chiffre { 0% { transform: scale(2); opacity: 0; } 30% { opacity: 1; } }
  .annonce { bottom: 27%; font-size: 1.7rem; color: #ffe05c; animation: surgir 1000ms ease-out forwards; }
  @keyframes surgir { 0% { transform: scale(0.4); } 18% { transform: scale(1.15); } 28%, 75% { transform: scale(1); opacity: 1; } 100% { opacity: 0; } }

  .bilan {
    position: absolute;
    left: 50%;
    top: 56%;
    z-index: 8;
    transform: translate(-50%, -50%);
    width: min(340px, calc(100vw - 32px));
    padding: 18px 18px 20px;
    border: 3px solid var(--gold);
    border-radius: 14px;
    background: rgba(26, 17, 10, 0.95);
    box-shadow: 0 0 0 100vmax rgba(0, 0, 0, 0.35), 0 0 40px rgba(255, 205, 70, 0.45);
    text-align: center;
    color: var(--parchment);
  }
  .bilan-etoiles { font-size: 3.4rem; line-height: 1; color: #4a3d29; }
  .bilan-etoiles .gagnee { display: inline-block; color: #ffe05c; text-shadow: 0 0 16px rgba(255, 210, 60, 0.8); animation: etoile 420ms cubic-bezier(0.3, 1.7, 0.5, 1) calc(var(--n) * 170ms) backwards; }
  @keyframes etoile { 0% { transform: scale(3) rotate(-60deg); opacity: 0; } }
  .bilan-mult { font-family: 'Cinzel', serif; font-size: 3.6rem; font-weight: 700; line-height: 1.15; color: #ffe05c; }
  .bilan-texte { font-size: 1.1rem; }
  .bilan-score { margin: 6px 0 14px; color: var(--parchment-dim); }
  .bilan-record { margin-left: 8px; color: #ffe05c; font-weight: 700; }
  .bilan-ancien { margin-left: 8px; opacity: 0.8; }
  .rate .bilan-texte { margin-bottom: 14px; }
  .bilan-btn {
    position: relative;
    overflow: hidden;
    width: 100%;
    min-height: 54px;
    border: 2px solid var(--gold);
    border-radius: 10px;
    background: linear-gradient(#8f1f2b, #5f1119);
    color: #fff;
    font-family: 'Cinzel', serif;
    font-size: 1.2rem;
    font-weight: 700;
    cursor: pointer;
  }
  .bilan-reste { position: absolute; left: 0; bottom: 0; height: 5px; width: 100%; background: #ffe05c; transform-origin: 0 50%; animation: vide linear forwards; }
  @keyframes vide { to { transform: scaleX(0); } }

  @media (min-width: 800px) {
    .champ { box-shadow: 0 0 0 14px #4a2d14, 0 0 0 17px #24140a, 0 0 0 100vmax rgba(20, 12, 6, 0.55); }
    .bandeau-armee img { width: 52px; height: 52px; margin-left: -10px; }
  }
  @media (max-width: 600px) {
    .bandeau-armee img { width: 30px; height: 30px; }
    .arc { width: 124px; }
    .annonce { font-size: 1.4rem; }
  }
  @media (max-height: 560px) {
    .bandeau { height: 84px; }
    .bandeau-sprite img { height: 38px; }
    .bilan-etoiles { font-size: 2.2rem; }
    .bilan-mult { font-size: 2.4rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    .eclat, .onde { display: none; }
    .porteur, .main, .presse .chrono, .doree::after { animation: none; }
  }
</style>
