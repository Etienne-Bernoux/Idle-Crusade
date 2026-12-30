<script>
  import { formatNumber } from '../lib/format.js'
  import { MARGE_RECORD } from '../lib/avant-garde.js'

  export let zone = 1
  export let max = 1
  export let nom = ''
  export let visuel = null
  export let troupes = []
  export let onZone = () => {}

  const PAS = [-10, -1, 1, 10]
</script>

<div class="choix-depart">
  <div class="choix-titre">Départ choisi</div>
  <div class="choix-scene" style:background-image={visuel ? `url(${visuel})` : 'none'}>
    <span class="choix-zone">Zone {formatNumber(zone)}</span>
    <span class="choix-nom">{nom}</span>
  </div>
  {#if max > 1}
    <div class="choix-pas">
      {#each PAS as pas (pas)}
        <button
          type="button"
          aria-label="{pas > 0 ? 'Avancer' : 'Reculer'} de {Math.abs(pas)} zone{Math.abs(pas) > 1 ? 's' : ''}"
          disabled={pas > 0 ? zone >= max : zone <= 1}
          on:click={() => onZone(zone + pas)}
        >{pas > 0 ? '+' : '−'}{Math.abs(pas)}</button>
      {/each}
      <button type="button" class="choix-max" disabled={zone >= max} on:click={() => onZone(max)}>Max {formatNumber(max)}</button>
    </div>
  {/if}
  <div class="choix-note">
    {#if max <= 1}
      Atteins la zone {MARGE_RECORD + 2} pour partir plus loin.
    {:else if zone > 1}
      Troupes ouvertes : {troupes.join(', ')}. Tu pars avec l'or des zones sautées.
    {:else}
      Toute la route depuis le début.
    {/if}
  </div>
</div>

<style>
  .choix-depart { display: flex; flex-direction: column; gap: 6px; margin-top: 10px; text-align: center; }
  .choix-titre { font-family: 'Cinzel', serif; color: var(--gold); }
  .choix-scene {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 72px;
    padding: 6px;
    border: 1px solid var(--leather);
    border-radius: 6px;
    background-size: cover;
    background-position: center;
    text-shadow: 0 0 4px #000, 1px 1px 2px #000;
  }
  .choix-zone { font-family: 'Cinzel', serif; font-size: 1.2rem; color: var(--gold); }
  .choix-nom { font-size: 0.85rem; color: var(--parchment); }
  .choix-pas { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)) minmax(0, 1.6fr); gap: 6px; }
  .choix-pas button {
    min-width: 0;
    min-height: 44px;
    padding: 0 2px;
    border: 1px solid var(--gold);
    border-radius: 6px;
    background: rgba(212, 175, 55, 0.18);
    color: var(--parchment);
    font: inherit;
    cursor: pointer;
  }
  .choix-pas button:disabled { opacity: 0.4; cursor: default; }
  .choix-note { font-size: 0.8rem; color: var(--parchment-dim); }
</style>
