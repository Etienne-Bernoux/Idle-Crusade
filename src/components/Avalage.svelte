<script>
  export let avalage
</script>

<div class="avalage" data-ecailles={avalage.ecailles} aria-hidden="true"
  style:--de-x="{avalage.de.x}px" style:--de-y="{avalage.de.y}px"
  style:--vers-x="{avalage.vers.x}px" style:--vers-y="{avalage.vers.y}px">
  <img class="proie" class:gobee={!!avalage.dragon} src={avalage.proie} alt=""
    style:width="{Math.min(avalage.de.taille, 160)}px" />
  {#if avalage.dragon}
    <span class="chasseur" data-selle={avalage.selle} style:width="{avalage.vers.taille}px">
      <img class="bete" src={avalage.dragon} alt="" />
      {#if avalage.cavalier}
        <img class="cavalier" src={avalage.cavalier.sprite} alt="" data-cavalier={avalage.cavalier.id} />
      {/if}
    </span>
  {:else}
    <span class="gnam">💥</span>
  {/if}
</div>

<style>
  .avalage { position: fixed; inset: 0; z-index: 30; overflow: hidden; pointer-events: none; }
  .proie, .chasseur, .gnam { position: absolute; top: 0; left: 0; translate: -50% -50%; }
  img { image-rendering: pixelated; filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.8)); }
  .chasseur { aspect-ratio: 1; animation: pique 1.2s ease-in-out both; }
  .bete { display: block; width: 100%; height: 100%; filter: var(--teinte,) drop-shadow(0 0 10px #ffd75a); }
  .cavalier {
    position: absolute;
    left: var(--selle-x);
    top: var(--selle-y);
    width: var(--selle-taille);
    aspect-ratio: 1;
    object-fit: contain;
    filter: var(--halo);
  }
  .proie { animation: aspiree 0.85s ease-in both; }
  .proie.gobee { animation: gobee 1.2s ease-in-out both; }
  .gnam { font-size: 2rem; transform: translate(var(--vers-x), var(--vers-y)); animation: gnam 0.5s ease-out 0.75s both; }
  @keyframes pique {
    0% { transform: translate(var(--vers-x), var(--vers-y)); }
    40%, 52% { transform: translate(var(--de-x), var(--de-y)) scale(1.7); }
    100% { transform: translate(var(--vers-x), var(--vers-y)); }
  }
  @keyframes gobee {
    0%, 40% { transform: translate(var(--de-x), var(--de-y)); opacity: 1; }
    52% { transform: translate(var(--de-x), var(--de-y)) scale(0.35); opacity: 1; }
    90%, 100% { transform: translate(var(--vers-x), var(--vers-y)) scale(0); opacity: 0; }
  }
  @keyframes aspiree {
    0% { transform: translate(var(--de-x), var(--de-y)); }
    100% { transform: translate(var(--vers-x), var(--vers-y)) scale(0.08) rotate(300deg); }
  }
  @keyframes gnam {
    0% { opacity: 0; scale: 0.3; }
    40% { opacity: 1; scale: 1.3; }
    100% { opacity: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .avalage { display: none; }
  }
</style>
