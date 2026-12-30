<script>
  import { fade } from 'svelte/transition'

  export let kind
  export let spriteUrl

  const TITRES = { jacquerie: 'LA JACQUERIE !', charge: 'LA GRANDE CHARGE !' }
  const COUREURS = { jacquerie: 18, charge: 9 }

  const rang = (i, pas, modulo) => (i * pas) % modulo

  $: coureurs = Array.from({ length: COUREURS[kind] }, (_, i) => ({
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
  <strong class="titre">{TITRES[kind]}</strong>
</div>

<style>
  .scene {
    position: fixed;
    inset: 0;
    z-index: 45;
    overflow: hidden;
    pointer-events: none;
  }
  .jacquerie { background: linear-gradient(to top, rgba(150, 50, 0, 0.75), rgba(255, 120, 20, 0.25) 55%, rgba(20, 8, 0, 0.45)); }
  .charge { background: linear-gradient(to top, rgba(120, 90, 40, 0.8), rgba(212, 175, 55, 0.25) 55%, rgba(8, 10, 30, 0.45)); }
  .titre {
    position: absolute;
    z-index: 30;
    top: max(30%, 236px);
    left: 8px;
    right: 8px;
    font-family: 'Cinzel', serif;
    font-size: clamp(2rem, 9vw, 5rem);
    line-height: 1.1;
    text-align: center;
    color: #ffe28a;
    text-shadow: 0 0 22px rgba(255, 120, 20, 0.95), 3px 3px 0 #000, -1px -1px 0 #000;
    animation: claque 0.45s cubic-bezier(0.2, 1.6, 0.4, 1) both;
  }
  .coureur {
    --taille: clamp(96px, 22vmin, 190px);
    position: absolute;
    left: 0;
    bottom: calc(var(--bas) * 52vh - 3vh);
    width: var(--taille);
    height: var(--taille);
    animation: court 1.15s linear calc(var(--delai) * 0.7s) both;
  }
  .charge .coureur {
    --taille: clamp(150px, 34vmin, 300px);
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
    to { transform: translateX(105vw); }
  }
  @keyframes trepigne {
    to { transform: translateY(-9%) rotate(3deg); }
  }
  @keyframes claque {
    from { opacity: 0; transform: scale(2.4); }
  }
  @media (prefers-reduced-motion: reduce) {
    .titre, .coureur img, .coureur i { animation: none; }
    .coureur { animation: none; left: calc(var(--delai) * (100vw - var(--taille))); }
  }
</style>
