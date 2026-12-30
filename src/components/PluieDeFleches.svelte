<script>
  import Fleche from './Fleche.svelte'

  export let salves
</script>

<div class="pluie" aria-hidden="true">
  {#each salves as salve (salve.id)}
    {#each salve.fleches as f, i (i)}
      <span class="trait" class:argent={salve.argent} style:left="{f.x}%" style:top="{f.y}%" style:--delai="{f.delai}ms" style:--angle="{f.angle}deg"><Fleche /></span>
    {/each}
  {/each}
</div>

<style>
  .pluie { position: absolute; inset: -10% -25% 0; z-index: 2; pointer-events: none; }
  .trait {
    position: absolute;
    width: 46px;
    margin: -5px 0 0 -46px;
    transform-origin: 100% 50%;
    transform: rotate(var(--angle));
    opacity: 0;
    filter: drop-shadow(0 0 4px rgba(255, 214, 90, 0.9));
    animation: tombe 760ms cubic-bezier(0.3, 0, 0.9, 0.6) var(--delai) both;
  }
  .trait.argent { filter: grayscale(1) brightness(1.5) drop-shadow(0 0 5px #dfe6f5) drop-shadow(0 0 9px #9fb0ff); }
  @keyframes tombe {
    0% { opacity: 0; transform: rotate(var(--angle)) translateX(-330px); }
    12% { opacity: 1; }
    34% { opacity: 1; transform: rotate(var(--angle)) translateX(0); }
    40% { transform: rotate(calc(var(--angle) + 5deg)) translateX(0); }
    46% { transform: rotate(calc(var(--angle) - 3deg)) translateX(0); }
    52%, 78% { opacity: 1; transform: rotate(var(--angle)) translateX(0); }
    100% { opacity: 0; transform: rotate(var(--angle)) translateX(0); }
  }
  @media (max-width: 600px) {
    .pluie { transform: scaleX(-1); }
  }
  @media (prefers-reduced-motion: reduce) {
    .trait { animation: pose 760ms linear var(--delai) both; }
    @keyframes pose { 0%, 100% { opacity: 0; } 20%, 80% { opacity: 1; } }
  }
</style>
