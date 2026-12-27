<script>
  import { formatNumber } from '../lib/format.js'
  import { CAMP } from '../lib/regles.js'

  export let jetons = []
  export let auCombat = 0
  export let total = 0
  export let message = null
  export let secoue = null
  export let onToucher = () => {}
</script>

<div class="jetons">
  <div class="jetons-total">{formatNumber(auCombat)} / {formatNumber(total)}</div>
  <div class="jetons-rang">
    {#each jetons as j (j.id)}
      <button class="jeton" class:repos={j.repos} class:secoue={secoue === j.id} data-jeton={j.id}
        aria-pressed={j.repos} aria-label="{j.repos ? 'Rappeler les' : 'Envoyer les'} {j.pluriel}{j.repos ? '' : ' au camp'}"
        on:click={() => onToucher(j.id)}>
        <img src={j.spriteUrl} alt="" />
        <span class="jeton-combat">{formatNumber(j.auCombat)}</span>
        <span class="jeton-camp" class:vide={!j.auCamp}>{CAMP.sprite} {formatNumber(j.auCamp)}</span>
      </button>
    {/each}
  </div>
  <div class="jetons-message" role="status">
    {#if message}{#key message.cle}<span>{message.texte}</span>{/key}{/if}
  </div>
</div>

<style>
  .jetons { margin-top: 0.4rem; text-align: center; }
  .jetons-total { font-size: 1.05rem; font-weight: bold; color: var(--gold); font-variant-numeric: tabular-nums; }
  .jetons-rang { display: flex; justify-content: center; gap: 8px; margin-top: 4px; }
  .jeton {
    flex: 0 1 68px;
    min-width: 56px;
    min-height: 56px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1px;
    padding: 3px 0;
    font: inherit;
    line-height: 1.1;
    color: var(--parchment);
    background: rgba(212, 175, 55, 0.1);
    border: 2px solid var(--gold);
    border-radius: 10px;
    cursor: pointer;
    touch-action: manipulation;
  }
  .jeton img { width: 34px; height: 34px; object-fit: contain; pointer-events: none; }
  .jeton-combat { font-size: 1rem; font-weight: bold; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .jeton-camp { font-size: 0.7rem; white-space: nowrap; color: var(--parchment-dim); }
  .jeton-camp.vide { visibility: hidden; }
  .jeton.repos { border-color: var(--leather); background: rgba(0, 0, 0, 0.45); }
  .jeton.repos img, .jeton.repos .jeton-combat { filter: grayscale(1); opacity: 0.45; }
  .jeton.secoue { animation: refuser 0.4s ease; }
  .jetons-message { min-height: 1.3rem; margin-top: 2px; font-size: 0.95rem; font-weight: bold; color: var(--gold); }
  @keyframes refuser {
    20%, 60% { transform: translateX(-5px); }
    40%, 80% { transform: translateX(5px); }
  }
  @media (max-width: 360px) {
    .jetons-rang { gap: 6px; }
    .jeton { min-width: 48px; min-height: 48px; }
    .jeton-combat { font-size: 0.85rem; }
    .jeton-camp { font-size: 0.6rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    .jeton.secoue { animation: none; border-style: dashed; }
  }
</style>
