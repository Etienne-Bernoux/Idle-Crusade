<script>
  import { DRAGON, dragonHit, nextDragonSize, dragonSize } from '../lib/dragon.js'
  import { perSecond } from '../lib/combat.js'
  import { formatNumber, formatMult } from '../lib/format.js'

  export let unlocked = false
  export let level = 0
  export let plan
  export let sprite
  export let tickMs
  export let onFeed = () => {}

  $: size = dragonSize(level)
  $: next = nextDragonSize(level)
  $: missing = next ? next.level - level : 0

  function onKeydown(event) {
    if (unlocked && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      onFeed()
    }
  }
</script>

<div
  class="unit unit-dragon"
  class:locked={!unlocked}
  class:insolvable={unlocked && plan.count === 0}
  on:click={() => unlocked && onFeed()}
  on:keydown={onKeydown}
  role="button"
  tabindex={unlocked ? 0 : -1}
>
  <div class="unit-icon">
    <img src={sprite} alt="Dragon" class="unit-icon-img" />
  </div>
  <div class="unit-info">
    <div class="unit-name">{size?.name ?? 'Dragon'}</div>
    {#if unlocked}
      <div class="unit-stats">
        {#if level}
          +{formatMult(perSecond(dragonHit(level), tickMs))} dégâts/s
        {:else}
          Nourris-le pour qu'il naisse
        {/if}
      </div>
      {#if next && level}
        <div class="unit-milestone">encore {formatNumber(missing)} pour devenir {next.noun}</div>
      {/if}
      <div class="unit-role">
        <span class="unit-role-name">🔥 Souffle</span>
        <span class="unit-role-next">toutes les {formatNumber(DRAGON.breathEvery)} frappes, l'ennemi brûle</span>
      </div>
      <div class="unit-cost">
        Nourrir
        {#if plan.displayQty > 1}<span class="unit-qty">×{formatNumber(plan.displayQty)}</span>{/if}
        🪙 {formatNumber(plan.displayCost)}
      </div>
    {:else}
      <div class="unit-stats">Se débloque à l'écran Légende : {formatNumber(DRAGON.cost)} points</div>
      <div class="unit-cost">🔒 verrouillé</div>
    {/if}
  </div>
  <div class="unit-count">{unlocked ? formatNumber(level) : '—'}</div>
</div>
