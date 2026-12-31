<script>
  import { fade } from 'svelte/transition'

  export let kind
  export let spriteUrl

  const TITRES = { jacquerie: 'LA JACQUERIE !', charge: 'LA GRANDE CHARGE !', lances: 'LA PLUIE DE LANCES !', geant: 'LE GÉANT !', jugement: 'LE JUGEMENT !' }
  const COUREURS = { jacquerie: 18, charge: 9 }
  const LANCES = 44
  const TIREURS = 5

  const rang = (i, pas, modulo) => (i * pas) % modulo

  const lances = Array.from({ length: LANCES }, (_, i) => ({
    x: rang(i, 17, LANCES) / LANCES,
    y: rang(i, 29, LANCES) / LANCES,
    delai: rang(i, 13, LANCES) / LANCES,
  }))

  $: coureurs = Array.from({ length: COUREURS[kind] ?? 0 }, (_, i) => ({
    bas: rang(i, 7, COUREURS[kind]) / COUREURS[kind],
    delai: rang(i, 5, COUREURS[kind]) / COUREURS[kind],
    feu: kind === 'jacquerie' && i % 3 === 0,
  }))
</script>

<div class="scene {kind}" aria-hidden="true" transition:fade={{ duration: 150 }}>
  {#each coureurs as c, i (i)}
    <span class="coureur" style:--bas={c.bas} style:--delai={c.delai} style:z-index={Math.round((1 - c.bas) * 20)}>
      <img src={spriteUrl} alt="" />
      {#if c.feu}<i>🔥</i>{/if}
    </span>
  {/each}
  {#if kind === 'lances'}
    {#each lances as l, i (i)}
      <span class="lance" style:--x={l.x} style:--y={l.y} style:--delai={l.delai}></span>
    {/each}
    <div class="rang">
      {#each Array(TIREURS) as _}<img src={spriteUrl} alt="" />{/each}
    </div>
  {/if}
  {#if kind === 'geant'}
    <span class="onde"></span>
    <img class="titan" src={spriteUrl} alt="" />
  {/if}
  {#if kind === 'jugement'}
    <span class="ciel"></span>
    <span class="colonne"></span>
    <img class="archange" src={spriteUrl} alt="" />
    <span class="eclair"></span>
  {/if}
  <strong class="titre">{TITRES[kind]}</strong>
</div>

<style>
  .scene {
    position: absolute;
    inset: 0;
    container-type: size;
    z-index: 45;
    overflow: hidden;
    pointer-events: none;
  }
  .jacquerie { background: linear-gradient(to top, rgba(150, 50, 0, 0.75), rgba(255, 120, 20, 0.25) 55%, rgba(20, 8, 0, 0.45)); }
  .charge { background: linear-gradient(to top, rgba(120, 90, 40, 0.8), rgba(212, 175, 55, 0.25) 55%, rgba(8, 10, 30, 0.45)); }
  .lances { background: linear-gradient(to bottom, rgba(10, 16, 40, 0.85), rgba(90, 120, 170, 0.3) 55%, rgba(8, 10, 20, 0.55)); }
  .lance {
    position: absolute;
    left: calc(var(--x) * 100cqw);
    top: calc(14cqh + var(--y) * 40cqh);
    width: 6px;
    height: clamp(90px, 18cqh, 170px);
    background: linear-gradient(to bottom, #5a3b1c, #b98a4a 75%, #dfe6f0 75%);
    clip-path: polygon(25% 0, 75% 0, 75% 76%, 100% 80%, 50% 100%, 0 80%, 25% 76%);
    filter: drop-shadow(0 0 6px rgba(180, 210, 255, 0.9));
    animation: pique 0.55s cubic-bezier(0.5, 0, 1, 1) calc(var(--delai) * 1.1s) both;
  }
  .rang {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 3cqh;
    display: flex;
    justify-content: center;
  }
  .rang img {
    width: 20%;
    max-width: 180px;
    object-fit: contain;
    image-rendering: pixelated;
    filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.8));
    animation: trepigne 0.22s ease-in-out infinite alternate;
  }
  .geant { background: linear-gradient(to top, rgba(90, 10, 20, 0.85), rgba(190, 40, 40, 0.25) 55%, rgba(15, 5, 20, 0.6)); }
  .titan {
    position: absolute;
    left: calc(50% - min(70cqw, 45cqh));
    bottom: -4cqh;
    width: min(140cqw, 90cqh);
    height: min(140cqw, 90cqh);
    object-fit: contain;
    object-position: bottom;
    image-rendering: pixelated;
    transform-origin: bottom center;
    filter: drop-shadow(0 0 26px rgba(255, 190, 60, 0.9));
    animation: grandit 1.9s cubic-bezier(0.3, 0, 0.2, 1) both;
  }
  .onde {
    position: absolute;
    left: 50%;
    bottom: 4cqh;
    width: 40cqw;
    height: 12cqw;
    margin-left: -20cqw;
    border: 8px solid #ffe28a;
    border-radius: 50%;
    opacity: 0;
    animation: choc 0.55s ease-out 1.25s forwards;
  }
  .jugement { background: rgba(8, 6, 30, 0.75); }
  .ciel {
    position: absolute;
    left: -25cqw;
    right: -25cqw;
    top: -30cqh;
    height: 70cqh;
    background: radial-gradient(ellipse 50% 50%, #fffbe6, rgba(255, 214, 90, 0.7) 45%, transparent);
    animation: ouvre 0.6s ease-out both;
  }
  .colonne {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    background: linear-gradient(to right, transparent, rgba(255, 230, 150, 0.75) 28%, #fffdf2 50%, rgba(255, 230, 150, 0.75) 72%, transparent);
    transform-origin: top center;
    animation: descend 1.9s cubic-bezier(0.4, 0, 0.2, 1) both;
  }
  .archange {
    position: absolute;
    left: calc(50% - min(40cqw, 30cqh));
    bottom: 8cqh;
    width: min(80cqw, 60cqh);
    height: min(80cqw, 60cqh);
    object-fit: contain;
    image-rendering: pixelated;
    filter: drop-shadow(0 0 30px #ffd75a) drop-shadow(0 0 6px #000);
    animation: eleve 1.9s ease-out both;
  }
  .eclair {
    position: absolute;
    inset: 0;
    background: #fff;
    opacity: 0;
    animation: eblouit 0.5s ease-out 0.75s forwards;
  }
  .titre {
    position: absolute;
    z-index: 30;
    top: max(30%, 150px);
    left: 8px;
    right: 8px;
    font-family: 'Cinzel', serif;
    text-wrap: balance;
    font-size: clamp(2rem, 9cqw, 5rem);
    line-height: 1.1;
    text-align: center;
    color: #ffe28a;
    text-shadow: 0 0 22px rgba(255, 120, 20, 0.95), 3px 3px 0 #000, -1px -1px 0 #000;
    animation: claque 0.45s cubic-bezier(0.2, 1.6, 0.4, 1) both;
  }
  .coureur {
    --taille: clamp(96px, 22cqmin, 190px);
    position: absolute;
    left: 0;
    bottom: calc(var(--bas) * 52cqh - 3cqh);
    width: var(--taille);
    height: var(--taille);
    animation: court 1.15s linear calc(var(--delai) * 0.7s) both;
  }
  .charge .coureur {
    --taille: clamp(150px, 34cqmin, 300px);
    animation-duration: 0.95s;
    animation-delay: calc(var(--delai) * 0.8s);
  }
  .coureur img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    image-rendering: pixelated;
    filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.8));
    animation: trepigne 0.22s ease-in-out infinite alternate;
  }
  .charge .coureur::before {
    content: '';
    position: absolute;
    right: 62%;
    bottom: 0;
    width: 90%;
    height: 34%;
    background: radial-gradient(ellipse 50% 50%, rgba(235, 215, 170, 0.85), transparent);
  }
  .coureur i {
    position: absolute;
    top: -18%;
    left: 8%;
    font-style: normal;
    font-size: calc(var(--taille) * 0.34);
    animation: trepigne 0.18s ease-in-out infinite alternate;
  }
  @keyframes court {
    from { transform: translateX(-110%); }
    to { transform: translateX(105cqw); }
  }
  @keyframes trepigne {
    to { transform: translateY(-9%) rotate(3deg); }
  }
  @keyframes pique {
    from { opacity: 0; transform: translate(-30cqw, -70cqh) rotate(-22deg); }
    20% { opacity: 1; }
    to { transform: rotate(-22deg); }
  }
  @keyframes grandit {
    0% { transform: scale(0.15); }
    45% { transform: scale(1.05); }
    55% { transform: scale(1) translateY(-6cqh); }
    66% { transform: scale(1.25, 0.82) translateY(5cqh); }
    100% { transform: scale(1); }
  }
  @keyframes choc {
    from { opacity: 1; transform: scale(0.3); }
    to { opacity: 0; transform: scale(3.4); }
  }
  @keyframes ouvre {
    from { opacity: 0; transform: scale(0.1, 0.4); }
  }
  @keyframes descend {
    0% { transform: scale(0.04, 0); }
    25% { transform: scale(0.08, 1); }
    55% { transform: scale(1.3, 1); }
    100% { transform: scale(0.8, 1); }
  }
  @keyframes eleve {
    from { opacity: 0; transform: translateY(14cqh); }
    45% { opacity: 1; }
    to { transform: translateY(-6cqh); }
  }
  @keyframes eblouit {
    from { opacity: 0.85; }
    to { opacity: 0; }
  }
  @keyframes claque {
    from { opacity: 0; transform: scale(2.4); }
  }
  @media (prefers-reduced-motion: reduce) {
    .titre, .coureur img, .coureur i, .lance, .rang img, .titan, .onde, .ciel, .colonne, .archange, .eclair { animation: none; }
    .lance { rotate: -22deg; }
    .coureur { animation: none; left: calc(var(--delai) * (100cqw - var(--taille))); }
  }
</style>
