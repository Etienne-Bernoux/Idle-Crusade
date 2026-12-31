<script>
  import { onDestroy } from 'svelte'
  import { fly } from 'svelte/transition'
  import { armyRanks } from '../lib/army.js'
  import { rankOf } from '../lib/upgrades.js'
  import { fourthStar } from '../lib/legende-troupes.js'
  import { NOMS_OISEAUX } from '../lib/banniere.js'
  import { VISITEURS } from '../lib/visiteur.js'
  import Sceau from './Sceau.svelte'
  import RankStars from './RankStars.svelte'
  import Couronne from './Couronne.svelte'

  export let counts
  export let troops
  export let order
  export let sceaux = []
  export let liens = []
  export let enflammee = false
  export let trained = {}
  export let legends = []
  export let judging = false
  export let actif = null
  export let oiseau = null
  export let onBanniere = () => {}
  export let familles = []
  export let sacre = false

  const rankEls = {}
  let army
  let standards
  let ghost = null

  $: ranks = armyRanks(counts, order)
  $: cordes = liens
    .map(lien => {
      const places = lien.troupes.map(id => ranks.findIndex(r => r.id === id))
      if (places.includes(-1)) return null
      const [debut, fin] = [...places].sort((a, b) => a - b)
      return { ...lien, debut, fin, hauteur: Math.max(...places.map(i => ranks[i].figures)) }
    })
    .filter(Boolean)
    .sort((a, b) => (a.fin - a.debut) - (b.fin - b.debut))

  function still() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  function enter(node) {
    return fly(node, { x: -24, duration: still() ? 0 : 350 })
  }

  function arriver(node) {
    return fly(node, { x: 90, y: -70, duration: still() ? 0 : 700 })
  }

  function plant(node) {
    return fly(node, { y: -60, duration: still() ? 0 : 700 })
  }

  export function hop(id, delai = 0) {
    if (still()) return
    rankEls[id]?.animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-7px)' }, { transform: 'translateY(0)' }],
      { duration: 260, easing: 'ease-out', delay: delai },
    )
  }

  export function salut() {
    const etendard = standards?.querySelector('.standard.actif')
    if (still()) {
      etendard?.animate(
        [{ filter: 'none' }, { filter: 'brightness(1.7) drop-shadow(0 0 7px #ffd75a)' }, { filter: 'none' }],
        { duration: 600 },
      )
      return
    }
    etendard?.animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-9px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(0)' }],
      { duration: 420, easing: 'ease-out' },
    )
    ranks.forEach((rank, i) => hop(rank.id, i * 90))
  }

  export function strike(id) {
    if (still()) return
    rankEls[id]?.animate(
      [
        { transform: 'translateX(0) scale(1)' },
        { transform: 'translate(-6px, 0) scale(1)', offset: 0.2 },
        { transform: 'translate(34px, -10px) scale(1.35)', offset: 0.5 },
        { transform: 'translateX(0) scale(1)' },
      ],
      { duration: 480, easing: 'ease-in-out' },
    )
  }

  export function lunge() {
    if (still()) return
    army?.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(9px)' }, { transform: 'translateX(0)' }],
      { duration: 400, easing: 'ease-in-out' },
    )
  }

  export function march() {
    if (still() || !army?.childElementCount) return
    ghost?.remove()
    const leaving = army.cloneNode(true)
    ghost = leaving
    leaving.classList.add('departing')
    army.after(leaving)
    const steps = Array.from({ length: 9 }, (_, i) => ({
      transform: `translate(${-i * 7}vw, ${i % 2 ? -5 : 0}px)`,
      opacity: i < 5 ? 1 : (8 - i) / 4,
    }))
    leaving.animate(steps, { duration: 1100, fill: 'forwards' }).onfinish = () => leaving.remove()
    army.animate(
      [{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }],
      { duration: 1400 },
    )
  }

  onDestroy(() => ghost?.remove())
</script>

<div class="army-ground">
  <slot />
  <div class="army-side" class:etendards={sceaux.length}>
    {#if sceaux.length}
      <div class="standards" bind:this={standards}>
        {#each sceaux as s (`${s.id}:${s.niveau}`)}
          <div class="standard" class:actif={s.id === actif} aria-hidden="true" data-serment={s.id} data-niveau={s.niveau} data-etoiles={s.etoiles} in:plant|global>
            <Sceau id={s.id} niveau={s.niveau} etoiles={s.etoiles} />
            <span class="standard-hampe"></span>
            {#if oiseau && s.id === actif}
              <span class="perchoir" data-oiseau={oiseau} in:arriver><span class="perche">{VISITEURS[oiseau].sprite}</span></span>
            {/if}
          </div>
        {/each}
        <button class="standard-geste" aria-label={oiseau ? `Relâcher ${NOMS_OISEAUX[oiseau]}` : 'Faire réagir l\'armée'} on:click={onBanniere}></button>
      </div>
    {/if}
    {#if familles.length}
      <div class="lueurs" aria-hidden="true" style:--n={ranks.length}>
        {#each familles as f (f.id)}
          <div class="lueur" class:large={f.palier === 4} data-famille={f.id} data-palier={f.palier} style:--couleur={f.couleur}>
            {#if f.palier === 4}<span class="lueur-emoji">{f.emoji}</span>{/if}
          </div>
        {/each}
      </div>
    {/if}
    <div class="army" class:enflammee class:couronnee={sacre} aria-hidden="true" bind:this={army}>
      {#each ranks as rank (rank.id)}
        <div class="army-rank" class:lie={liens.some(l => l.troupes.includes(rank.id) && ranks.some(r => r.id === l.troupes.find(t => t !== rank.id)))} class:juge={judging && rank.id === 'paladin'} data-troop={rank.id} data-rang={rankOf(trained, rank.id)} bind:this={rankEls[rank.id]}>
          {#if sacre}
            <span class="army-couronne"><Couronne /></span>
          {/if}
          {#if rank.banners}
            <div class="army-banners">
              {#each Array(rank.banners) as _}
                <span class="army-banner"></span>
              {/each}
            </div>
          {/if}
          {#each Array(rank.figures) as _, i (i)}
            <img class="army-figure" src={troops[rank.id].spriteUrl} alt="" in:enter|global />
          {/each}
          {#if rankOf(trained, rank.id)}
            {@const etoile = fourthStar(rank.id, legends, trained, false)}
            <span class="army-stars" class:quatre={etoile === 'awake'}><RankStars rank={rankOf(trained, rank.id)} fourth={etoile} empty={false} size={etoile === 'awake' ? 6.5 : 8} /></span>
          {/if}
        </div>
      {/each}
      {#each cordes as c, etage (c.id)}
        <div class="fanion-corde" data-lien={c.id}
          style:--pas="min(var(--rank), calc(100% / {ranks.length}))"
          style:--couleur={c.couleur}
          style:right="calc(var(--pas) * {c.debut + 0.5})"
          style:width="calc(var(--pas) * {c.fin - c.debut})"
          style:--etage="{etage * 9}px"
          style:--haut="calc(var(--figure) * {1 + (c.hauteur - 1) * 0.45} + var(--banner) + {etage * 9}px)">
          <span class="fanion-drap"></span>
        </div>
      {/each}
    </div>
  </div>
</div>

<style>
  .army-ground {
    position: relative;
    align-self: stretch;
    height: 0;
    margin-top: -16px;
    z-index: 2;
    pointer-events: none;
  }
  .army-side {
    --figure: 36px;
    position: absolute;
    bottom: 10px;
    right: calc(50% + 88px);
    width: min(140px, calc(50vw - 392px));
  }
  .standards {
    position: absolute;
    inset: -30px 0 2px;
    display: flex;
    justify-content: space-evenly;
    padding-left: 42px;
  }
  .standard { display: flex; flex-direction: column; flex: 0 1 30px; min-width: 0; }
  .standard.actif { position: absolute; left: 0; top: 0; bottom: 0; width: 34px; }
  .perchoir {
    position: absolute;
    top: -20px;
    left: -6px;
    right: -6px;
    display: flex;
    justify-content: center;
    font-size: 30px;
    line-height: 1;
    filter: drop-shadow(0 0 5px #ffd75a) drop-shadow(0 2px 2px rgba(0, 0, 0, 0.9));
  }
  .perche { display: block; animation: couve 1.6s ease-in-out infinite; }
  @keyframes couve { 50% { transform: scale(1.18) translateY(-2px); } }
  @media (prefers-reduced-motion: reduce) {
    .perche { animation: none; }
  }
  .standard-geste {
    position: absolute;
    left: -4px;
    top: -4px;
    width: 44px;
    height: calc(100% + 4px);
    min-height: 44px;
    padding: 0;
    background: none;
    border: 0;
    border-radius: 6px;
    cursor: pointer;
    pointer-events: auto;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }
  .standard-geste:focus-visible { outline: 2px solid var(--gold); }
  .standard-hampe { flex: 1; width: 11.1%; margin-left: 11.1%; background: linear-gradient(to right, #7a4f2a 50%, #4f3119 50%); }
  .lueurs {
    position: absolute;
    right: -10px;
    bottom: -9px;
    display: flex;
    width: max(96px, calc(var(--n) * var(--pas-lueur, 26px) + 20px));
    max-width: calc(100% + 20px);
    height: 22px;
  }
  .lueur {
    position: relative;
    flex: 1;
    min-width: 0;
    background: radial-gradient(ellipse 50% 50%, var(--couleur) 0%, var(--couleur) 30%, transparent 100%);
    opacity: 0.75;
  }
  .lueur.large { opacity: 1; transform: scale(1.2, 1.5); animation: souffle 2.4s ease-in-out infinite; }
  .lueur.large::after {
    content: '';
    position: absolute;
    inset: 3px 4px;
    border: 2px solid var(--couleur);
    border-radius: 50%;
    box-shadow: 0 0 8px var(--couleur), inset 0 0 8px var(--couleur);
  }
  @keyframes souffle {
    50% { opacity: 0.6; transform: scale(1.08, 1.2); }
  }
  .lueur-emoji {
    position: absolute;
    bottom: 4px;
    left: calc(50% - 8px);
    font-size: 14px;
    line-height: 1;
    opacity: 0;
    animation: monte 3s ease-out infinite;
  }
  @keyframes monte {
    0% { opacity: 0; translate: 0 0; }
    15% { opacity: 1; }
    100% { opacity: 0; translate: 0 -44px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .lueur.large { animation: none; }
    .lueur-emoji { bottom: -2px; left: -4px; opacity: 1; animation: none; }
  }
  .army {
    --rank: 26px;
    --banner: 10px;
    position: relative;
    display: flex;
    flex-direction: row-reverse;
    align-items: flex-end;
    width: 100%;
  }
  .army.enflammee { animation: halo 0.8s ease-in-out infinite; }
  @keyframes halo {
    0%, 100% { filter: drop-shadow(0 0 3px #ffd84a) brightness(1.15); }
    50% { filter: drop-shadow(0 0 5px #ffb52e) drop-shadow(0 0 10px #ff9a2b) brightness(1.4); }
  }
  @media (prefers-reduced-motion: reduce) {
    .army.enflammee { animation: none; filter: drop-shadow(0 0 5px #ffd84a) brightness(1.2); }
  }
  .army:global(.departing) {
    position: absolute;
    left: 0;
    bottom: 0;
  }
  .army-rank {
    display: flex;
    flex: 0 1 var(--rank);
    flex-direction: column;
    align-items: center;
    min-width: 0;
  }
  .army-rank.lie { animation: cadence 0.9s ease-in-out infinite; }
  @keyframes cadence {
    50% { transform: translateY(-3px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .army-rank.lie { animation: none; }
  }
  .army-couronne { position: relative; z-index: 3; margin-bottom: 1px; --couronne: 17px; filter: drop-shadow(0 0 3px var(--etoile-legende)); }
  .army.couronnee::before {
    content: '';
    position: absolute;
    z-index: -1;
    right: -12px;
    bottom: -10px;
    width: calc(100% + 24px);
    height: 34px;
    background: radial-gradient(ellipse 50% 50%, rgba(255, 215, 90, 0.85) 0%, rgba(199, 125, 255, 0.55) 55%, transparent 100%);
  }
  .army-figure {
    flex: none;
    width: var(--figure);
    height: var(--figure);
    image-rendering: pixelated;
    filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.8));
  }
  .army-figure + .army-figure { margin-top: calc(var(--figure) * -0.55); }
  .army-rank { position: relative; }
  .army-rank[data-rang='1'] .army-figure { filter: drop-shadow(0 0 3px #ffd75a); }
  .army-rank[data-rang='2'] .army-figure { filter: drop-shadow(0 0 2px #fff) drop-shadow(0 0 5px #ffc12e); }
  .army-rank[data-rang='3'] .army-figure { filter: drop-shadow(0 0 1px #fff) drop-shadow(0 0 2px #ffb000); }
  .army-stars.quatre :global(.stars) { gap: 0; }
  .army-stars {
    position: absolute;
    bottom: -7px;
    left: 50%;
    z-index: 1;
    transform: translateX(-50%);
    white-space: nowrap;
    line-height: 0;
    filter: drop-shadow(0 0 1px #000) drop-shadow(0 0 1px #000);
  }
  .army-rank.juge::before {
    content: '';
    position: absolute;
    left: 50%;
    bottom: 0;
    width: 96px;
    height: 96px;
    margin-left: -48px;
    background: radial-gradient(circle, rgba(255, 236, 150, 0.85) 0%, rgba(255, 200, 60, 0.35) 40%, transparent 70%);
    animation: juge 1.1s ease-in-out infinite;
  }
  .army-rank.juge .army-figure { position: relative; }
  @keyframes juge {
    50% { transform: scale(1.25); opacity: 0.65; }
  }
  @media (prefers-reduced-motion: reduce) {
    .army-rank.juge::before { animation: none; }
  }
  .army-banners {
    display: flex;
    gap: 1px;
    margin-bottom: -4px;
    position: relative;
    z-index: 1;
  }
  .army-banner {
    width: 5px;
    height: 10px;
    background: var(--gold);
    border-top: 2px solid var(--blood-bright);
    clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 70%, 0 100%);
  }
  .fanion-corde {
    position: absolute;
    z-index: 2;
    bottom: var(--haut);
    height: 7px;
    border-top: 3px solid var(--couleur);
    border-left: 2px solid var(--couleur);
    border-right: 2px solid var(--couleur);
    filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.9));
  }
  .fanion-drap {
    position: absolute;
    bottom: 100%;
    left: 50%;
    width: 13px;
    height: 9px;
    margin-bottom: 1px;
    background: var(--couleur);
    clip-path: polygon(0 0, 100% 50%, 0 100%);
    transform-origin: left center;
    animation: flotte 1.1s ease-in-out infinite;
  }
  @keyframes flotte {
    50% { transform: scaleX(0.65) skewY(-8deg); }
  }
  @media (prefers-reduced-motion: reduce) {
    .fanion-drap { animation: none; }
  }
  @media (min-width: 1100px) {
    .army-side { --figure: 48px; width: min(220px, calc(50vw - 392px)); }
    .army { --rank: 38px; --banner: 15px; }
    .lueurs { --pas-lueur: 38px; }
    .army-banner { width: 8px; height: 15px; }
    .army-banners { gap: 2px; }
    .army-couronne { --couronne: 26px; }
  }
  @media (min-width: 1100px) and (max-width: 1279px) {
    .army-side.etendards { --figure: 36px; }
    .etendards .army-banner { width: 5px; height: 10px; }
  }
  @media (max-width: 1279px) {
    .etendards .fanion-corde {
      top: calc(100% + var(--etage));
      bottom: auto;
      border-top: 0;
      border-bottom: 3px solid var(--couleur);
    }
    .etendards .fanion-drap { top: 100%; bottom: auto; margin: 1px 0 0; }
  }
  @media (min-width: 1280px) {
    .standards { top: -40px; left: auto; right: 156px; width: 112px; }
    .standard { flex-basis: 36px; }
    .standard.actif { width: 40px; }
    .standard-geste { left: -2px; }
  }
  @media (max-width: 900px) {
    .army-side { width: min(140px, calc(50vw - 112px)); }
  }
  @media (max-width: 600px) {
    .army-side {
      --figure: 30px;
      right: auto;
      left: calc(50% + 88px);
      transform: scaleX(-1);
    }
    .standards { top: -36px; }
    .lueur.large::before {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 50%;
      height: 40px;
      background: radial-gradient(ellipse 50% 100% at 50% 100%, var(--couleur), transparent);
      opacity: 0.7;
    }
    .lueur.large::after { inset: 2px 1px; border-width: 3px; box-shadow: 0 0 14px 3px var(--couleur), inset 0 0 12px var(--couleur); }
    .lueurs { height: 28px; bottom: -12px; }
    .lueur-emoji { scale: -1 1; font-size: 18px; left: calc(50% - 10px); }
    .standard:not(.actif) { flex: 0 0 22px; margin-left: -6px; }
  }
</style>
