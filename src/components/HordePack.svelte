<script>
  export let foes = []
  export let dorees = []
  export let away = false
</script>

<div class="horde-pack" class:away aria-hidden="true">
  {#each foes as foe, i}
    <span class="horde-foe place-{i}" class:doree={dorees.includes(i + 1)}>
      {#if foe.spriteUrl}
        <img src={foe.spriteUrl} alt="" class="horde-sprite" />
      {:else}
        {foe.sprite}
      {/if}
    </span>
  {/each}
</div>

<style>
  .horde-pack {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    pointer-events: none;
    font-size: 3rem;
  }
  .horde-pack.away { opacity: 0; }
  .horde-foe {
    grid-area: 1 / 1;
    line-height: 1;
    translate: var(--x) var(--y);
    filter: brightness(0.8) drop-shadow(0 6px 10px rgba(0, 0, 0, 0.6));
    animation: rush 0.45s ease-out var(--delay) backwards, stomp 1.6s ease-in-out calc(var(--delay) + 0.45s) infinite;
  }
  img { display: block; width: 1em; height: 1em; image-rendering: pixelated; }
  .place-0 { --x: -52px; --y: -24px; --from: -40px; --delay: 0s; }
  .place-1 { --x: 52px; --y: -24px; --from: 40px; --delay: 0.06s; }
  .place-2 { --x: -56px; --y: 30px; --from: -40px; --delay: 0.12s; z-index: 2; }
  .place-3 { --x: 56px; --y: 30px; --from: 40px; --delay: 0.18s; z-index: 2; }
  .horde-foe.doree { filter: sepia(1) saturate(5) brightness(1.2) drop-shadow(0 0 12px #ffd84a); }
  @keyframes rush {
    from { opacity: 0; transform: translateX(var(--from)) scale(0.6); }
  }
  @keyframes stomp {
    50% { transform: translateY(-6px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .horde-foe { animation: none; }
  }
</style>
