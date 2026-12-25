<script>
  import { formatNumber } from '../lib/format.js'
  import { SEUIL_COMPAGNONNAGE, gainCompagnon, compagnonnageReuni } from '../lib/compagnonnages.js'

  export let liste = []
  export let acquis = []
  export let counts = {}
  export let gold = 0
  export let troops = {}
  export let onBuy = () => {}

  function gainDe(lien, troupe, counts) {
    return formatNumber(Math.round(gainCompagnon(lien, troupe, counts) * 100))
  }
</script>

{#if liste.length}
  <div class="liens">
    <div class="liens-titre display">🚩 Compagnonnages</div>
    {#each liste as c (c.id)}
      {@const pris = acquis.includes(c.id)}
      {@const reuni = compagnonnageReuni(c.id, counts)}
      <div class="lien" class:pris data-lien={c.id} style:--couleur={c.couleur}>
        <div class="lien-nom display">{c.name}</div>
        <div class="lien-paire">
          {#each c.troupes as id (id)}
            <div class="lien-troupe">
              <img src={troops[id].spriteUrl} alt={troops[id].name} />
              {#if pris || reuni}
                <span class="lien-gain">+{gainDe(c.id, id, counts)} %</span>
              {:else}
                <span class="lien-compte" class:assez={counts[id] >= SEUIL_COMPAGNONNAGE}>
                  {formatNumber(Math.min(counts[id], SEUIL_COMPAGNONNAGE))}/{SEUIL_COMPAGNONNAGE}
                </span>
              {/if}
              <span class="lien-troupe-nom">{troops[id].name}</span>
            </div>
          {/each}
        </div>
        {#if pris}
          <div class="lien-scelle">🤝 Compagnons</div>
        {:else}
          <button class="lien-achat" disabled={!reuni || gold < c.price} on:click={() => onBuy(c.id)}>
            🤝 Lier · 🪙 {formatNumber(c.price)}
          </button>
        {/if}
      </div>
    {/each}
  </div>
{/if}

<style>
  .liens { padding: 10px 12px; }
  .liens-titre {
    margin-bottom: 8px;
    font-size: 0.85rem;
    color: var(--gold);
    text-align: center;
    text-transform: uppercase;
  }
  .lien {
    margin-bottom: 8px;
    padding: 8px;
    background: rgba(0, 0, 0, 0.25);
    border: 1px solid var(--leather);
    border-left: 4px solid var(--couleur);
    border-radius: 3px;
    text-align: center;
  }
  .lien.pris { border-color: var(--couleur); }
  .lien-nom { font-size: 0.85rem; color: var(--parchment); }
  .lien-paire {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
    margin: 4px 0 6px;
  }
  .lien-troupe { display: flex; flex-direction: column; align-items: center; }
  .lien-troupe img { width: 36px; height: 36px; image-rendering: pixelated; }
  .lien-troupe-nom { font-size: 0.75rem; color: var(--parchment-dim); }
  .lien-compte { font-family: 'Cinzel', serif; font-weight: 700; color: var(--parchment-dim); }
  .lien-compte.assez { color: #7ac74f; }
  .lien-gain {
    font-family: 'Cinzel', serif;
    font-size: 1.15rem;
    font-weight: 700;
    color: var(--couleur);
  }
  .lien-scelle { font-size: 0.8rem; color: var(--gold); }
  .lien-achat {
    width: 100%;
    min-height: 44px;
    font-family: 'Cinzel', serif;
    font-size: 0.85rem;
    color: var(--parchment);
    background: linear-gradient(to bottom, var(--leather-light), var(--leather));
    border: 1px solid var(--gold);
    border-radius: 3px;
    cursor: pointer;
  }
  .lien-achat:not(:disabled) { animation: appel 1.2s ease-in-out infinite; }
  .lien-achat:disabled { opacity: 0.45; cursor: not-allowed; border-color: var(--leather-light); }
  @keyframes appel {
    50% { box-shadow: 0 0 14px var(--gold); filter: brightness(1.3); }
  }
  @media (prefers-reduced-motion: reduce) {
    .lien-achat:not(:disabled) { animation: none; }
  }
</style>
