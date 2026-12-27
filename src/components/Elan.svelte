<script>
  import { ELANS, elanTicks } from '../lib/elan.js'

  export let elan
  export let tickMs
  export let surgePct = 0

  $: surge = ELANS[elan.id]
  $: mult = surge.goldMult * surge.dmgMult
  $: part = Math.min(1, elan.ticks / (elanTicks(elan.id, tickMs) * (1 + surgePct / 100)))
</script>

<div class="lueur {elan.id}" aria-hidden="true"></div>
<div class="elan {elan.id}" data-elan={elan.id} role="timer" aria-label="{surge.nom}, {surge.stat} ×{mult}">
  <span class="sprite">{surge.sprite}{#if surgePct}<span class="stretched">🚩</span>{/if}</span>
  <span class="mult">×{mult}</span>
  <span class="reste">{Math.ceil(elan.ticks * tickMs / 1000)}</span>
  <span class="jauge"><span class="plein" style:width="{part * 100}%" style:transition-duration="{tickMs}ms"></span></span>
</div>

<style>
  .lueur, .elan {
    --teinte: 255, 200, 40;
    pointer-events: none;
  }
  .ban {
    --teinte: 255, 70, 40;
  }
  :global(.combat) > .lueur {
    position: absolute;
    inset: 0;
    z-index: 0;
    background: rgba(var(--teinte), 0.16);
    box-shadow: inset 0 0 70px 18px rgba(var(--teinte), 0.75);
    animation: souffle 0.9s ease-in-out infinite alternate;
  }
  :global(.combat) > .elan {
    position: absolute;
    top: 17%;
    right: 6px;
    z-index: 8;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 76px;
    padding: 6px 4px 8px;
    border: 3px solid rgb(var(--teinte));
    border-radius: 12px;
    background: rgba(21, 16, 12, 0.85);
    box-shadow: 0 0 18px rgba(var(--teinte), 0.9);
    font-family: 'Cinzel', serif;
    font-weight: 800;
    line-height: 1.1;
  }
  .sprite {
    font-size: 2.2rem;
  }
  .stretched {
    font-size: 1.2rem;
  }
  .mult {
    font-size: 2rem;
    color: var(--gold);
  }
  .reste {
    font-size: 1.4rem;
    color: var(--parchment);
  }
  .jauge {
    width: 100%;
    height: 8px;
    margin-top: 4px;
    border-radius: 4px;
    overflow: hidden;
    background: #0a0805;
  }
  .plein {
    display: block;
    height: 100%;
    background: rgb(var(--teinte));
    transition: width linear;
  }
  @media (max-width: 600px) {
    :global(.combat:has(.perchoir)) > .elan {
      top: 39%;
      right: auto;
      left: 6px;
      padding: 3px 4px 5px;
    }
    :global(.combat:has(.perchoir)) > .elan .sprite { font-size: 1.3rem; }
    :global(.combat:has(.perchoir)) > .elan .mult { font-size: 1.4rem; }
    :global(.combat:has(.perchoir)) > .elan .reste { font-size: 1rem; }
  }
  @keyframes souffle {
    from { opacity: 0.6; }
    to { opacity: 1; }
  }
  @media (prefers-reduced-motion: reduce) {
    :global(.combat) > .lueur {
      animation: none;
    }
  }
  :global(.combat.surging .pop) {
    font-size: 2.3rem;
    color: var(--gold);
  }
  :global(.dps-value.dps-elan) {
    font-size: 1.5rem;
    color: #ff8a3c;
  }
</style>
