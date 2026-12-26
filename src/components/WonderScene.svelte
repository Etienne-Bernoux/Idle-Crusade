<script>
  import { formatNumber } from '../lib/format.js'

  export let blazing = false
  export let flags = 0
  export let fx = []

  const FLAGS_MAX = 5
</script>

<div class="wonder-scene" aria-hidden="true">
  {#if blazing}
    <div class="blaze">{#each Array(9) as _, i}<span style:--i={i}>🔥</span>{/each}</div>
  {/if}
  {#if flags}
    <div class="flags">
      {#each Array(Math.min(FLAGS_MAX, flags)) as _}<span class="flag"></span>{/each}
      <strong>{formatNumber(flags)}</strong>
    </div>
  {/if}
  {#each fx.filter(f => f.kind === 'charge') as f (f.id)}
    <div class="charge">🐎🐎🐎</div>
  {/each}
  {#each fx.filter(f => f.kind === 'coins') as f (f.id)}
    <div class="coins">{#each Array(10) as _, i}<span style:--i={i}>🪙</span>{/each}</div>
  {/each}
</div>

<style>
  :global(.combat) > .wonder-scene {
    position: absolute;
    inset: 0;
    z-index: 2;
    overflow: hidden;
    pointer-events: none;
  }
  .blaze {
    position: absolute;
    inset: auto 0 -6px;
    display: flex;
    justify-content: space-between;
    font-size: 2.6rem;
    line-height: 1;
    filter: drop-shadow(0 -6px 14px rgba(255, 110, 20, 0.9));
  }
  .blaze span {
    transform-origin: 50% 100%;
    animation: flicker 0.45s ease-in-out calc(var(--i) * -0.13s) infinite alternate;
  }
  .flags {
    position: absolute;
    right: 14px;
    bottom: 60px;
    display: flex;
    align-items: flex-end;
    gap: 3px;
    font-family: 'Cinzel', serif;
    color: var(--gold);
    text-shadow: 0 0 4px #000, 1px 1px 0 #000;
  }
  .flag {
    position: relative;
    width: 14px;
    height: 40px;
    border-left: 3px solid #7a4f2a;
  }
  .flag::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 14px;
    height: 16px;
    background: linear-gradient(to bottom, var(--blood-bright) 60%, var(--gold) 60%);
    clip-path: polygon(0 0, 100% 0, 70% 50%, 100% 100%, 0 100%);
  }
  .charge {
    position: absolute;
    top: 42%;
    left: 0;
    font-size: 4.4rem;
    line-height: 1;
    white-space: nowrap;
    filter: drop-shadow(0 0 14px rgba(255, 180, 70, 0.9));
    animation: gallop 1.2s ease-in forwards;
  }
  .coins span {
    position: absolute;
    top: -40px;
    left: calc(8% + var(--i) * 9%);
    font-size: 1.8rem;
    animation: rain 1s ease-in calc(var(--i) * 0.03s) both;
  }
  @keyframes flicker {
    from { transform: scaleY(0.85); }
    to { transform: scaleY(1.2) translateX(2px); }
  }
  @keyframes gallop {
    from { transform: translateX(-100%) scaleX(-1); }
    to { transform: translateX(100vw) scaleX(-1); }
  }
  @keyframes rain {
    0% { transform: translateY(0) rotate(0); opacity: 1; }
    80% { opacity: 1; }
    100% { transform: translateY(60vh) rotate(300deg); opacity: 0; }
  }
  @media (max-width: 600px) {
    :global(.combat:has(.flags)) { padding-bottom: 44px; }
    .flags { right: 10px; bottom: 6px; }
    .flag { width: 9px; height: 26px; border-left-width: 2px; }
    .flag::after { width: 9px; height: 11px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .blaze span { animation: none; }
    .charge { animation: none; left: calc(50% - 6.6rem); transform: scaleX(-1); }
    .coins span { animation: none; top: 20%; }
  }
</style>
