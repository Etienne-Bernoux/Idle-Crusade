<script>
  import RelicIcon from './RelicIcon.svelte'

  export let rage = 0
  export let golden = false
  export let mined = false
  export let goldenMult = 1
  export let orbit = []
  export let fx = []
  export let away = false

  const ORBIT_SIZES = { legendaire: 34, mythique: 40 }
</script>

<div class="wonder-foe" aria-hidden="true">
  {#if rage > 0}
    <span class="rage" class:away style:--rage={rage}></span>
  {/if}
  {#if golden && !away}
    <span class="price">{mined ? '⛏️' : '✨'} ×{goldenMult}</span>
  {/if}
  {#if orbit.length}
    <span class="ring">
      <span class="orbit">
        {#each orbit as relic, i (i)}
          <span class="relic" class:legendary={relic.rarity === 'legendaire'} class:mythic={relic.rarity === 'mythique'} style:--turn="{i / orbit.length}turn">
            <span class="upright"><span class="level"><RelicIcon def={relic.def} rarity={relic.rarity} size={ORBIT_SIZES[relic.rarity] ?? 26} /></span></span>
          </span>
        {/each}
      </span>
    </span>
  {/if}
  {#each fx.filter(f => f.kind === 'reap') as f (f.id)}
    <span class="scythe">🌾</span>
  {/each}
</div>

<style>
  .wonder-foe {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    pointer-events: none;
  }
  .wonder-foe > * { grid-area: 1 / 1; }
  .rage {
    width: 150%;
    height: 150%;
    border-radius: 50%;
    background: radial-gradient(circle, transparent 32%, rgba(255, 30, 20, 0.75) 46%, transparent 70%);
    opacity: var(--rage);
    transition: opacity 0.3s;
    animation: throb 0.5s ease-in-out infinite alternate;
  }
  .rage.away { opacity: 0; }
  .price {
    align-self: start;
    justify-self: end;
    margin: 8px -34px 0 0;
    padding: 2px 8px;
    font-family: 'Cinzel', serif;
    font-size: 1.3rem;
    font-weight: 800;
    white-space: nowrap;
    color: var(--gold);
    background: rgba(20, 13, 5, 0.9);
    border: 2px solid var(--gold);
    border-radius: 999px;
    box-shadow: 0 0 16px rgba(255, 216, 74, 0.9);
  }
  .ring { transform: translateY(-10px) scaleY(var(--tilt)); --tilt: 0.55; }
  .level { display: block; transform: scaleY(calc(1 / var(--tilt))); }
  .orbit {
    display: block;
    position: relative;
    width: 0;
    height: 0;
    animation: turn 16s linear infinite;
  }
  .relic {
    position: absolute;
    width: 0;
    height: 0;
    display: grid;
    place-items: center;
    transform: rotate(var(--turn)) translateY(var(--orbit, -84px)) rotate(calc(-1 * var(--turn)));
  }
  .upright { animation: turn 16s linear infinite reverse; filter: drop-shadow(0 0 5px rgba(255, 230, 150, 0.8)); }
  .legendary .upright { filter: drop-shadow(0 0 12px #ffd84a); }
  .mythic .upright { filter: drop-shadow(0 0 14px #b14cff); }
  .scythe {
    font-size: 4.6rem;
    animation: sweep 0.7s ease-out forwards;
  }
  @keyframes turn { to { transform: rotate(1turn); } }
  @keyframes throb { to { transform: scale(1.08); } }
  @keyframes sweep {
    0% { opacity: 0; transform: translateX(-90px) rotate(-70deg); }
    25% { opacity: 1; }
    100% { opacity: 0; transform: translateX(90px) rotate(70deg); }
  }
  @media (max-width: 600px) {
    .orbit { --orbit: -70px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .orbit, .upright, .rage { animation: none; }
    .scythe { animation: none; opacity: 0.8; }
  }
</style>
