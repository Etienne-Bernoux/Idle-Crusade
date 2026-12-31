<script>
  import { formatNumber } from '../lib/format.js'

  export let classe = ''
  export let titre = ''
  export let description = ''
  export let cost = 0
  export let owned = false
  export let points = 0
  export let onAcheter = () => {}
  export let fenetre = false

  let confirmation = false

  function acheter() {
    confirmation = false
    onAcheter()
  }
</script>

<div class="achat {classe}" class:acquis={owned}>
  <div class="depart-titre">{titre}</div>
  <div class="depart-desc">{description}</div>
  {#if owned}
    <button type="button" class="depart-bouton" disabled>✓ Débloqué</button>
  {:else if confirmation}
    <div class="depart-desc">
      <strong>{formatNumber(cost)} points de Légende</strong>, dépensés pour de bon : la redistribution ne les rend pas.
    </div>
    <div class="depart-actions">
      <button type="button" class="depart-bouton annuler" on:click={() => confirmation = false}>Annuler</button>
      <button type="button" class="depart-bouton confirmer" on:click={acheter}>Débloquer</button>
    </div>
  {:else}
    <button type="button" class="depart-bouton acheter" disabled={points < cost} on:click={() => fenetre ? onAcheter() : confirmation = true}>
      Débloquer · {formatNumber(cost)} ✨
    </button>
  {/if}
</div>

<style>
  .achat {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px;
    border: 1px solid rgba(212, 175, 55, 0.45);
    border-radius: 8px;
    text-align: center;
  }
  .achat.acquis { border-color: var(--gold); box-shadow: 0 0 10px rgba(212, 175, 55, 0.5); }
  .depart-titre { font-family: 'Cinzel', serif; color: var(--gold); }
  .depart-desc { font-size: 0.85rem; color: var(--parchment); }
  .depart-desc + .depart-actions, .depart-desc + .depart-bouton { margin-top: auto; }
  .depart-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .depart-bouton {
    min-height: 44px;
    border: 1px solid var(--gold);
    border-radius: 6px;
    background: rgba(212, 175, 55, 0.18);
    color: var(--parchment);
    font: inherit;
    cursor: pointer;
  }
  .depart-bouton:disabled { opacity: 0.55; cursor: default; border-color: rgba(212, 175, 55, 0.35); background: transparent; }
  .acquis .depart-bouton { opacity: 1; color: var(--gold); }
</style>
