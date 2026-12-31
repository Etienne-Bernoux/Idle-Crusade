<script>
  import { DRAGON, dragonShare, dragonSize, nextDragonSize, nextScaleTier, scaleTier } from '../lib/dragon.js'
  import { perSecond } from '../lib/combat.js'
  import { RIDER } from '../lib/rider.js'
  import { formatNumber, formatMult } from '../lib/format.js'

  export let unlocked = false
  export let bosses = 0
  export let scales = 0
  export let dps = 0
  export let appetite = 1
  export let sprite
  export let tickMs
  export let rider = null
  export let troops = []
  export let onRide

  const EFFECTS = {
    paysan: 'l\'ennemi en feu lâche de l\'or.',
    soldat: `la brûlure dure ${formatNumber(RIDER.burnTicks)} temps au lieu de ${formatNumber(DRAGON.burnTicks)}.`,
    chevalier: 'la brûlure ignore l\'armure.',
    champion: 'le souffle peut faire un critique.',
    paladin: `chaque souffle avance tes compétences de ${formatNumber(RIDER.rechargeMs / 1000)}\u202fs.`,
  }

  $: size = dragonSize(bosses)
  $: next = nextDragonSize(bosses)
  $: tier = scaleTier(scales)
  $: nextTier = nextScaleTier(scales)
  $: seated = troops.find(t => t.id === rider)
  $: line = !seated ? 'Choisis qui monte sur son dos : il change le souffle.'
    : seated.unlocked ? `${seated.name} en selle : ${EFFECTS[seated.id]}`
    : `${seated.name} remontera quand tu l'auras débloqué.`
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
  {#if unlocked && size}
    <div class="selle">
      <div class="selle-choix" role="group" aria-label="Cavalier du Dragon">
        {#each troops as t (t.id)}
          <button class="selle-troupe" class:choisie={t.id === rider} data-troupe={t.id} disabled={!t.unlocked}
            aria-pressed={t.id === rider} aria-label={t.name} title={t.name} on:click={() => onRide(t.id)}>
            <img src={t.spriteUrl} alt="" />
          </button>
        {/each}
      </div>
      <div class="selle-effet">{line}</div>
    </div>
  {/if}
</div>

<style>
  .unit-dragon { cursor: default; flex-wrap: wrap; }
  .selle { flex-basis: 100%; min-width: 0; }
  .selle-choix { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
  .selle-troupe {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 44px;
    padding: 2px;
    border: 1px solid rgba(212, 175, 55, 0.3);
    border-radius: 6px;
    background: rgba(0, 0, 0, 0.25);
    cursor: pointer;
  }
  .selle-troupe img { width: 34px; height: 34px; image-rendering: pixelated; }
  .selle-troupe.choisie { border: 2px solid var(--gold); background: rgba(212, 175, 55, 0.22); }
  .selle-troupe:disabled { cursor: not-allowed; }
  .selle-troupe:disabled img { filter: brightness(0); opacity: 0.45; }
  .selle-effet { margin-top: 4px; font-size: 0.75rem; color: var(--parchment-dim); }
  .unit-icon-img { filter: var(--teinte,) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6)); }
</style>
