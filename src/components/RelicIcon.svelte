<script>
  import { RARITIES } from '../lib/reliques.js'

  export let def
  export let rarity
  export let size = 44
  export let marques = []
  export let porte = false

  $: complete = porte && marques.find(m => m.palier === 4)
</script>

<span class="relic-frame {rarity}" class:famille-complete={complete} style:--famille={complete ? complete.couleur : null} title="{def.name} · {RARITIES[rarity].label}"
  style:--rarity={RARITIES[rarity].color} style:--size="var(--relic-size, {size}px)">
  {#if def.spriteUrl}
    <img src={def.spriteUrl} alt={def.name} />
  {:else}
    {def.sprite}
  {/if}
  {#if rarity === 'mythique'}<span class="relic-spark" aria-hidden="true">✨</span>{/if}
  {#if size >= 36}
    {#each marques as m, i (m.id)}
      <span class="relic-marque" class:second={i > 0} class:grise={porte && !m.palier} class:allumee={porte && m.palier}
        style:--couleur={m.couleur} data-famille={m.id} aria-hidden="true">{m.emoji}</span>
    {/each}
  {/if}
</span>

<style>
  .relic-frame {
    position: relative;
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
    box-shadow: inset 0 0 0 1px rgba(12, 8, 5, 0.9), inset 0 0 0 2px #e9d2ff, 0 0 12px 3px var(--rarity);
  }
  .relic-spark { position: absolute; top: -7px; right: -7px; font-size: max(11px, calc(var(--size) * 0.3)); }
  .relic-frame.famille-complete { outline: 3px solid var(--famille); outline-offset: 1px; }
  .relic-marque {
    position: absolute;
    bottom: -5px;
    left: -5px;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 19px;
    height: 19px;
    font-size: 14px;
    background: rgba(12, 8, 5, 0.9);
    border: 1px solid var(--leather-light);
    border-radius: 50%;
  }
  .relic-marque.second { right: -5px; left: auto; }
  .relic-marque.grise { filter: grayscale(1) brightness(0.8); }
  .relic-marque.allumee { border: 2px solid var(--couleur); box-shadow: 0 0 6px var(--couleur); }
  img {
    display: block;
    width: 92%;
    height: 92%;
    object-fit: contain;
  }
</style>
