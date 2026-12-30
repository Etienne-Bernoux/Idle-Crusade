<script>
  import { fade } from 'svelte/transition'
  import RelicIcon from './RelicIcon.svelte'
  import { RARITIES } from '../lib/reliques.js'
  import { POUVOIRS } from '../lib/pouvoirs.js'

  export let relic
  export let def

  $: pouvoir = POUVOIRS[def.slot]
</script>

<div class="mythic-scene" role="status" transition:fade={{ duration: 200 }}>
  <div class="mythic-stage">
    <span class="mythic-rays"></span>
    {#each [0, 1, 2] as i (i)}
      <span class="mythic-source s{i}" aria-hidden="true"><RelicIcon {def} rarity="legendaire" size={72} /></span>
    {/each}
    <span class="mythic-flash"></span>
    <span class="mythic-born"><RelicIcon {def} rarity="mythique" size={128} /></span>
  </div>
  <div class="mythic-words">
    <div class="mythic-name display">{def.name}{relic.level > 0 ? ` +${relic.level}` : ''}</div>
    <div class="mythic-rank display">✨ {RARITIES.mythique.label} ✨</div>
    <div class="mythic-power">{pouvoir.sprite} {pouvoir.nom}</div>
    <div class="mythic-phrase">{pouvoir.phrase}</div>
  </div>
</div>

<style>
  .mythic-scene {
    position: fixed;
    inset: 0;
    z-index: 200;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    padding: 16px;
    overflow: hidden;
    text-align: center;
    pointer-events: none;
    background: radial-gradient(circle, #1c0b2b 0%, #0d0515 60%, #050208 100%);
  }
  .mythic-stage { position: relative; display: grid; place-items: center; grid-template: 240px / 240px; width: 240px; height: 240px; }
  .mythic-stage > * { grid-area: 1 / 1; }
  .mythic-rays {
    width: 340px;
    height: 340px;
    background: repeating-conic-gradient(rgba(177, 76, 255, 0.8) 0 9deg, transparent 9deg 30deg);
    -webkit-mask: radial-gradient(circle, #000 20%, transparent 70%);
    mask: radial-gradient(circle, #000 20%, transparent 70%);
    animation: appear 0.3s 0.9s both, spin 8s linear infinite;
  }
  .mythic-source { --angle: 0deg; animation: converge 0.9s ease-in both; }
  .mythic-source.s1 { --angle: 120deg; }
  .mythic-source.s2 { --angle: 240deg; }
  .mythic-flash {
    width: 100vmax;
    height: 100vmax;
    background: radial-gradient(circle, #fff 0%, #b14cff 25%, transparent 65%);
    opacity: 0;
    animation: flash 0.6s 0.85s both;
  }
  .mythic-born { animation: born 0.7s 0.9s cubic-bezier(0.2, 1.5, 0.4, 1) both; }
  .mythic-words { position: relative; display: flex; flex-direction: column; gap: 6px; max-width: 420px; animation: appear 0.4s 1.2s both; }
  .mythic-name { font-size: 1.7rem; line-height: 1.15; color: var(--parchment); }
  .mythic-rank { font-size: 1.25rem; color: #d9a8ff; text-shadow: 0 0 16px #b14cff; }
  .mythic-power { font-size: 1.2rem; font-weight: 700; color: var(--gold); }
  .mythic-phrase { font-size: 1.05rem; color: var(--parchment); }
  @keyframes converge {
    0% { opacity: 0; transform: rotate(var(--angle)) translateY(-200px) rotate(calc(-1 * var(--angle))); }
    15% { opacity: 1; }
    95% { opacity: 1; }
    100% { opacity: 0; transform: rotate(calc(var(--angle) + 360deg)) translateY(0) rotate(calc(-360deg - var(--angle))); }
  }
  @keyframes flash {
    30% { opacity: 1; }
    100% { opacity: 0; }
  }
  @keyframes born {
    from { opacity: 0; transform: scale(0.2); }
  }
  @keyframes appear {
    from { opacity: 0; }
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  @media (prefers-reduced-motion: reduce) {
    .mythic-rays, .mythic-born, .mythic-words { animation: none; }
    .mythic-source, .mythic-flash { display: none; }
  }
</style>
