<script>
  import { RARITIES } from '../lib/reliques.js'

  export let def
  export let rarity
  export let size = 44
</script>

<span class="relic-frame {rarity}" title="{def.name} · {RARITIES[rarity].label}"
  style:--rarity={RARITIES[rarity].color} style:--size="var(--relic-size, {size}px)">
  {#if def.spriteUrl}
    <img src={def.spriteUrl} alt={def.name} />
  {:else}
    {def.sprite}
  {/if}
  {#if rarity === 'mythique'}<span class="relic-spark" aria-hidden="true">✨</span>{/if}
</span>

<style>
  .relic-frame {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: var(--size);
    height: var(--size);
    font-size: calc(var(--size) * 0.6);
    line-height: 1;
    text-shadow: none;
    background: radial-gradient(circle at 50% 40%, rgba(20, 14, 9, 0.62), rgba(12, 8, 5, 0.92) 85%), var(--rarity);
    border: 2px solid var(--rarity);
    border-radius: 6px;
  }
  .relic-frame.rare { box-shadow: 0 0 5px var(--rarity); }
  .relic-frame.legendaire { box-shadow: 0 0 9px 1px var(--rarity); }
  .relic-frame.mythique {
    position: relative;
    box-shadow: inset 0 0 0 1px rgba(12, 8, 5, 0.9), inset 0 0 0 2px #e9d2ff, 0 0 12px 3px var(--rarity);
  }
  .relic-spark { position: absolute; top: -7px; right: -7px; font-size: max(11px, calc(var(--size) * 0.3)); }
  img {
    display: block;
    width: 92%;
    height: 92%;
    object-fit: contain;
  }
</style>
