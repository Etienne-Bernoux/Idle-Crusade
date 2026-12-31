<script>
  import { fade } from 'svelte/transition'
  import RankStars from './RankStars.svelte'

  export let evolution
</script>

<div class="evolution" data-troop={evolution.id} data-rang={evolution.rank} data-etoile={evolution.etoile} role="status" transition:fade={{ duration: 200 }}>
  <div class="evolution-carte">
    <div class="evolution-figure">
      <span class="evolution-rayons"></span>
      <img class:nouveau-ne={evolution.coquille} src={evolution.spriteUrl} alt={evolution.troop} />
      {#if evolution.coquille}
        <img class="coquille haut" src={evolution.coquille} alt="" />
        <img class="coquille bas" src={evolution.coquille} alt="" />
      {/if}
    </div>
    {#if evolution.rank}<RankStars rank={evolution.rank} fourth={evolution.etoile === 'awake' ? 'awake' : null} size={24} />{/if}
    <div class="evolution-avant">{evolution.before}</div>
    <div class="evolution-nom display">{evolution.name}</div>
    <div class="evolution-effet">{evolution.effect}</div>
  </div>
</div>

<style>
  .evolution {
    position: fixed;
    inset: 0;
    z-index: 200;
    display: grid;
    place-items: center;
    pointer-events: none;
    background: radial-gradient(circle, rgba(20, 12, 4, 0.98) 0%, rgba(20, 12, 4, 0.95) 60%, rgba(20, 12, 4, 0.88) 100%);
  }
  .evolution-carte {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    max-width: min(420px, calc(100vw - 32px));
    text-align: center;
    animation: arrive 0.55s cubic-bezier(0.2, 1.5, 0.4, 1) both;
  }
  .evolution-figure { position: relative; display: grid; place-items: center; width: 190px; height: 190px; }
  .evolution-figure img {
    position: relative;
    width: 128px;
    height: 128px;
    image-rendering: pixelated;
    filter: drop-shadow(0 0 14px rgba(255, 215, 90, 0.9));
    animation: grandit 0.9s ease-out both;
  }
  .evolution-figure .nouveau-ne { animation: eclot 1.8s ease-out both; }
  .evolution-figure .coquille { position: absolute; animation: none; }
  .evolution-figure .coquille.haut { clip-path: polygon(0 0, 100% 0, 100% 46%, 80% 56%, 62% 44%, 45% 57%, 28% 45%, 12% 55%, 0 46%); animation: saute-haut 1.8s ease-in both; }
  .evolution-figure .coquille.bas { clip-path: polygon(0 46%, 12% 55%, 28% 45%, 45% 57%, 62% 44%, 80% 56%, 100% 46%, 100% 100%, 0 100%); animation: saute-bas 1.8s ease-in both; }
  @keyframes eclot {
    0%, 40% { opacity: 0; transform: scale(0.3); }
    70% { opacity: 1; transform: scale(1.2); filter: brightness(2) drop-shadow(0 0 24px #ffd75a); }
  }
  @keyframes saute-haut {
    0%, 8% { rotate: 0deg; }
    14% { rotate: -10deg; }
    20% { rotate: 9deg; }
    26% { rotate: -7deg; }
    40% { translate: 0 0; rotate: 0deg; opacity: 1; }
    100% { translate: -50px -110px; rotate: -70deg; opacity: 0; }
  }
  @keyframes saute-bas {
    0%, 8% { rotate: 0deg; }
    14% { rotate: -10deg; }
    20% { rotate: 9deg; }
    26% { rotate: -7deg; }
    40% { translate: 0 0; rotate: 0deg; opacity: 1; }
    100% { translate: 20px 90px; rotate: 25deg; opacity: 0; }
  }
  .evolution-rayons {
    position: absolute;
    inset: -20px;
    background: repeating-conic-gradient(rgba(255, 215, 90, 0.75) 0 10deg, transparent 10deg 30deg);
    -webkit-mask: radial-gradient(circle, #000 20%, transparent 70%);
    mask: radial-gradient(circle, #000 20%, transparent 70%);
    animation: tourne 8s linear infinite;
  }
  .evolution-avant { font-size: 1rem; color: var(--parchment-dim); text-decoration: line-through; }
  .evolution-nom { font-size: 1.8rem; line-height: 1.15; color: var(--gold); text-shadow: 0 0 16px rgba(212, 175, 55, 0.8); }
  .evolution-effet { font-size: 1.1rem; color: var(--parchment); }
  @keyframes arrive {
    from { opacity: 0; transform: scale(0.6); }
  }
  @keyframes grandit {
    0% { transform: scale(0.6); filter: brightness(4) drop-shadow(0 0 30px #fff); }
    60% { transform: scale(1.15); filter: brightness(2) drop-shadow(0 0 24px #ffd75a); }
  }
  @keyframes tourne {
    to { transform: rotate(360deg); }
  }
  @media (prefers-reduced-motion: reduce) {
    .evolution-carte, .evolution-figure img, .evolution-figure .nouveau-ne, .evolution-rayons { animation: none; }
    .evolution-figure .coquille { display: none; }
  }
</style>
