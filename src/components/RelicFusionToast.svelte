<script>
  import { onMount } from 'svelte'
  import { fade } from 'svelte/transition'
  import RelicIcon from './RelicIcon.svelte'
  import { RARITIES, RELIQUES } from '../lib/reliques.js'
  import { belleFusion, lignesRangement } from '../lib/rangement.js'

  export let rangement
  export let onDone = () => {}

  const DUREE_MS = 2200

  onMount(() => {
    const fin = setTimeout(onDone, DUREE_MS)
    return () => clearTimeout(fin)
  })

  $: best = rangement.fusions.length ? belleFusion(rangement.fusions) : null
</script>

<div class="fusion-toast" role="status" transition:fade={{ duration: 200 }} style:--relic-color={best ? RARITIES[best.rarity].color : '#d8652f'}>
  {#if best}<RelicIcon def={RELIQUES[best.defId]} rarity={best.rarity} size={40} />{/if}
  <span class="fusion-toast-body">
    {#each lignesRangement(rangement) as ligne}<span>{ligne}</span>{/each}
  </span>
</div>

<style>
  .fusion-toast {
    position: absolute;
    inset: -14px 0 auto;
    z-index: 30;
    display: flex;
    gap: 0.5rem;
    align-items: center;
    width: fit-content;
    max-width: 100%;
    margin: 0 auto;
    padding: 4px 10px;
    border: 2px solid var(--relic-color);
    border-radius: 0.5rem;
    background: rgba(20, 14, 8, 0.96);
    box-shadow: 0 0 18px color-mix(in srgb, var(--relic-color) 45%, transparent);
    font-size: 0.85rem;
    line-height: 1.25;
    text-align: left;
    pointer-events: none;
  }
  .fusion-toast-body { display: flex; flex-direction: column; min-width: 0; }
</style>
