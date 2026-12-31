<script>
  import { DRAGON, dragonShare, dragonSize, nextDragonSize, nextScaleTier, scaleTier } from '../lib/dragon.js'
  import { perSecond } from '../lib/combat.js'
  import { formatNumber, formatMult } from '../lib/format.js'

  export let unlocked = false
  export let bosses = 0
  export let scales = 0
  export let dps = 0
  export let appetite = 1
  export let sprite
  export let tickMs

  $: size = dragonSize(bosses)
  $: next = nextDragonSize(bosses)
  $: tier = scaleTier(scales)
  $: nextTier = nextScaleTier(scales)
</script>

<div class="unit unit-dragon" class:locked={!unlocked} data-ecailles={tier}>
  <div class="unit-icon">
    <img src={sprite} alt="Dragon" class="unit-icon-img" />
  </div>
  <div class="unit-info">
    <div class="unit-name">{unlocked ? size?.name ?? 'Œuf' : 'Dragon'}</div>
    {#if unlocked}
      <div class="unit-stats">
        {#if size}
          +{formatMult(perSecond(dps, tickMs))} dégâts/s (+{formatNumber(Math.round(100 * dragonShare(bosses, scales)))}&#8239;% de l'armée)
        {:else}
          Il n'attaque pas encore
        {/if}
      </div>
      <div class="unit-milestone dragon-faim">
        {size?.name ?? 'Œuf'} · {formatNumber(bosses)} / {formatNumber(next?.bosses ?? DRAGON.cap)} boss{appetite > 1 ? ` · ×${formatMult(appetite)} dégâts` : ''}
      </div>
      {#if tier || scales}
        <div class="unit-milestone dragon-ecailles">
          Écailles{tier ? ` ${DRAGON.tiers[tier - 1].name}` : ''} · {formatNumber(scales)}{nextTier ? ` / ${formatNumber(nextTier.scales)}` : ''}
        </div>
      {/if}
      <div class="unit-role">
        {#if size}
          <span class="unit-role-name">🔥 Souffle</span>
          <span class="unit-role-next">toutes les {formatNumber(DRAGON.breathEvery)} frappes, l'ennemi brûle</span>
        {:else}
          <span class="unit-role-next">Il avale chaque boss vaincu pour éclore</span>
        {/if}
      </div>
    {:else}
      <div class="unit-stats">Se débloque à l'écran Légende : {formatNumber(DRAGON.cost)} points</div>
      <div class="unit-cost">🔒 verrouillé</div>
    {/if}
  </div>
  <div class="unit-count">{unlocked ? formatNumber(bosses) : '—'}</div>
</div>

<style>
  .unit-dragon { cursor: default; }
  .unit-icon-img { filter: var(--teinte,) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6)); }
</style>
