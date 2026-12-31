<script>
  import { formatNumber } from '../lib/format.js'

  export let rows = []
  export let points = 0
  export let onChoisir = () => {}
</script>

<div class="troupes-legende">
  <div class="troupes-titre">Troupes de Légende</div>
  <div class="troupes-note">La 4ᵉ étoile d'une troupe : un exploit qui part tout seul et un nouveau costume. Elle demande trois étoiles, reste après Croisade et Légende, et se rallume à trois étoiles.</div>
  {#each rows as r (r.id)}
    <div class="troupe" class:acquise={r.owned} data-legende={r.id}>
      <img src={r.spriteUrl} alt={r.skin} />
      <div class="troupe-texte">
        <div class="troupe-nom">{r.name}</div>
        <div class="troupe-skin">{r.skin}</div>
        <div class="troupe-desc">{r.desc}</div>
        {#if r.owned && !r.ready}
          <div class="troupe-sommeil">💤 S'allume aux trois étoiles du {r.troopName}</div>
        {:else if !r.owned && !r.ready}
          <div class="troupe-manque">Il faut d'abord trois étoiles au {r.troopName}</div>
        {/if}
      </div>
      <button class="troupe-bouton" disabled={r.owned || !r.ready || points < r.cost} on:click={() => onChoisir(r.id)}>
        {#if r.owned}
          ✓ Débloquée
        {:else}
          ★ Faire évoluer · {formatNumber(r.cost)} ✨
        {/if}
      </button>
    </div>
  {/each}
  <slot />
</div>

<style>
  .troupes-legende { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
  .troupes-titre, .troupes-note { grid-column: 1 / -1; }
  .troupes-titre { font-family: 'Cinzel', serif; text-align: center; color: var(--gold); }
  .troupes-note { font-size: 0.8rem; text-align: center; color: var(--parchment-dim); }
  .troupe {
    display: grid;
    grid-template-columns: 72px minmax(0, 1fr);
    gap: 6px 10px;
    align-items: center;
    align-content: space-between;
    padding: 8px;
    border: 1px solid rgba(212, 175, 55, 0.45);
    border-radius: 8px;
    text-align: left;
  }
  .troupe.acquise { border-color: var(--gold); box-shadow: 0 0 10px rgba(212, 175, 55, 0.5); }
  .troupe img { width: 72px; height: 72px; object-fit: contain; image-rendering: pixelated; }
  .troupe-nom { font-family: 'Cinzel', serif; color: var(--gold); }
  .troupe-skin { font-size: 0.75rem; color: var(--parchment-dim); }
  .troupe-desc { font-size: 0.85rem; color: var(--parchment); }
  .troupe-sommeil { margin-top: 4px; font-size: 0.85rem; color: var(--gold); }
  .troupe-manque { margin-top: 4px; font-size: 0.85rem; color: var(--etoile-legende); }
  .troupe-bouton {
    grid-column: 1 / -1;
    min-height: 44px;
    border: 1px solid var(--gold);
    border-radius: 6px;
    background: rgba(212, 175, 55, 0.18);
    color: var(--parchment);
    font: inherit;
    cursor: pointer;
  }
  .troupe-bouton:disabled { opacity: 0.55; cursor: default; border-color: rgba(212, 175, 55, 0.35); background: transparent; }
  .troupe.acquise .troupe-bouton { opacity: 1; color: var(--gold); }
  @media (min-width: 620px) {
    .troupes-legende { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (min-width: 900px) {
    .troupes-legende { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
</style>
