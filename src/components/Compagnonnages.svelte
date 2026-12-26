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
    {#if liste.some(c => acquis.includes(c.id))}
      <div class="liens-scelles">
        {#each liste.filter(c => acquis.includes(c.id)) as c (c.id)}
          <div class="lien pris" data-lien={c.id} style:--couleur={c.couleur} title={c.name}>
            <span class="lien-nom-scelle">{c.name}</span>
            <span class="lien-paire">
              {#each c.troupes as id (id)}
                <img src={troops[id].spriteUrl} alt={troops[id].name} />
              {/each}
            </span>
            <span class="lien-gain">+{gainDe(c.id, c.troupes[0], counts)}&#8239;%</span>
          </div>
        {/each}
      </div>
    {/if}
    {#if liste.some(c => !acquis.includes(c.id) && !compagnonnageReuni(c.id, counts))}
      <p class="lien-regle">Rassemble {SEUIL_COMPAGNONNAGE} de chaque troupe pour sceller.</p>
    {/if}
    {#each liste.filter(c => !acquis.includes(c.id)) as c (c.id)}
      {@const reuni = compagnonnageReuni(c.id, counts)}
      <div class="lien ouvert" data-lien={c.id} style:--couleur={c.couleur}>
        <div class="lien-texte">
          <div class="lien-nom display">{c.name}</div>
          <div class="lien-etat">
            {#each c.troupes as id, i (id)}
              <img src={troops[id].spriteUrl} alt={troops[id].name} />
              {#if !reuni}
                <span class="lien-compte" class:assez={counts[id] >= SEUIL_COMPAGNONNAGE}>
                  {formatNumber(Math.min(counts[id], SEUIL_COMPAGNONNAGE))}/{SEUIL_COMPAGNONNAGE}
                </span>
              {:else if i === 0}
                <span class="lien-gain">→ +{gainDe(c.id, id, counts)}&#8239;%</span>
              {/if}
            {/each}
          </div>
        </div>
        <button class="lien-achat" disabled={!reuni || gold < c.price} on:click={() => onBuy(c.id)}>
          <span>Sceller ·</span>
          <span>🪙 {formatNumber(c.price)}</span>
        </button>
      </div>
    {/each}
  </div>
{/if}

<style>
  .liens { padding: 6px 12px; }
  .liens-scelles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-bottom: 6px; }
  .lien img { width: 28px; height: 28px; image-rendering: pixelated; }
  .lien.pris {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    gap: 1px;
    padding: 3px 2px;
    background: rgba(0, 0, 0, 0.25);
    border: 1px solid var(--couleur);
    border-radius: 6px;
  }
  .lien-nom-scelle { font-size: 0.68rem; line-height: 1.1; text-align: center; color: var(--parchment); }
  .lien-paire { display: flex; gap: 2px; }
  .lien.pris .lien-gain { font-size: 0.8rem; line-height: 1.1; }
  .lien-regle { margin: 0 0 4px; font-size: 0.76rem; text-align: center; color: var(--parchment-dim); }
  .lien.ouvert {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 6px;
    margin-bottom: 6px;
    padding: 3px 6px;
    background: rgba(0, 0, 0, 0.25);
    border: 1px solid var(--leather);
    border-left: 4px solid var(--couleur);
    border-radius: 3px;
  }
  .lien-nom {
    font-size: 0.8rem;
    color: var(--parchment);
    line-height: 1.15;
  }
  .lien-etat { display: flex; gap: 4px; align-items: center; font-size: 0.75rem; white-space: nowrap; }
  .lien-compte { font-family: 'Cinzel', serif; font-weight: 700; color: var(--parchment-dim); }
  .lien-compte.assez { color: #7ac74f; }
  .lien-gain {
    font-family: 'Cinzel', serif;
    font-size: 0.9rem;
    font-weight: 700;
    color: var(--couleur);
  }
  .lien-achat {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 0 8px;
    font-family: 'Cinzel', serif;
    font-size: 0.82rem;
    line-height: 1.2;
    color: var(--parchment);
    background: linear-gradient(to bottom, var(--leather-light), var(--leather));
    border: 1px solid var(--gold);
    border-radius: 3px;
    cursor: pointer;
    white-space: nowrap;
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
