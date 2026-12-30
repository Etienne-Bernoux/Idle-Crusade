<script>
  import { PALIERS, piecesDe } from '../lib/familles.js'
  import { RELIQUES, SLOT_ICONS } from '../lib/reliques.js'

  export let familles = []
  export let equipped = {}
  export let slots = []
  export let inventory = []
  export let tirOuvert = true
  export let muet = false

  const ETATS = { portee: 'portée', sac: 'dans le sac', manque: 'à trouver', fermee: '⛓️ fermé' }

  let ouverte = null

  $: presentes = familles.filter(f => f.pieces)
  $: detail = presentes.find(f => f.id === ouverte)
  $: lignes = detail ? piecesDe(detail.id, equipped, slots, inventory) : []
</script>

{#if presentes.length}
  <div class="familles">
    <div class="famille-puces" role="group" aria-label="Familles de reliques">
      {#each presentes as f (f.id)}
        <button class="famille-puce" class:eveillee={f.palier === 2} class:complete={f.palier === 4}
          class:ouverte={ouverte === f.id} style:--couleur={f.couleur} aria-expanded={ouverte === f.id}
          aria-label="{f.nom} : {f.pieces} pièces sur 4" on:click={() => ouverte = ouverte === f.id ? null : f.id}>
          <span aria-hidden="true">{f.emoji}</span> {f.pieces}/4
        </button>
      {/each}
    </div>
    {#if detail}
      <div class="famille-detail" style:--couleur={detail.couleur}>
        <div class="famille-nom">{detail.emoji} {detail.nom}</div>
        {#if detail.dort}<div class="famille-sommeil">💤 ton Serment la fait dormir</div>{/if}
        {#each PALIERS as seuil (seuil)}
          <div class="famille-phrase" class:endormie={detail.palier < seuil}>
            <strong>{seuil} pièces</strong> · {detail.paliers[seuil].phrase}
          </div>
        {/each}
        {#if detail.id === 'meute' && !tirOuvert}<div class="famille-attente">🏹 s’éveille avec le Pas de tir</div>{/if}
        {#if detail.id === 'pourfendeurs' && muet}<div class="famille-attente">🤫 pas d’annonce sous Silence</div>{/if}
        <ul class="famille-pieces">
          {#each lignes as ligne (ligne.slot)}
            <li class="famille-piece {ligne.etat}">
              <span>{SLOT_ICONS[ligne.slot]} {RELIQUES[ligne.defId].name}</span>
              <span class="famille-etat">{ETATS[ligne.etat]}</span>
            </li>
          {/each}
        </ul>
      </div>
    {/if}
  </div>
{/if}

<style>
  .familles { display: flex; flex-direction: column; gap: 6px; padding: 8px 10px 0; }
  .famille-puces { display: flex; justify-content: center; gap: 6px; }
  .famille-puce {
    flex: 1 1 0;
    min-width: 0;
    max-width: 92px;
    min-height: 44px;
    padding: 2px 4px;
    font-family: 'Cinzel', serif;
    font-size: 0.9rem;
    font-weight: 700;
    white-space: nowrap;
    color: var(--parchment-dim);
    background: rgba(0, 0, 0, 0.35);
    border: 2px solid var(--leather-light);
    border-radius: 999px;
    cursor: pointer;
    touch-action: manipulation;
  }
  .famille-puce.eveillee { color: var(--couleur); border-color: var(--couleur); box-shadow: 0 0 8px var(--couleur); }
  .famille-puce.complete {
    color: var(--bg-deep);
    background: linear-gradient(to bottom, #ffe9a0, var(--gold));
    border-color: #ffe9a0;
    box-shadow: 0 0 0 2px var(--couleur), 0 0 12px 3px var(--couleur);
  }
  .famille-puce.ouverte { filter: brightness(1.3); }
  .famille-detail {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 8px;
    font-size: 0.9rem;
    line-height: 1.25;
    color: var(--parchment);
    background: rgba(0, 0, 0, 0.35);
    border: 1px solid var(--couleur);
    border-radius: 6px;
  }
  .famille-nom { font-family: 'Cinzel', serif; font-weight: 700; color: var(--couleur); }
  .famille-phrase strong { color: var(--couleur); }
  .famille-phrase.endormie { opacity: 0.55; }
  .famille-sommeil, .famille-attente { color: var(--parchment-dim); }
  .famille-pieces { display: flex; flex-direction: column; gap: 2px; margin: 4px 0 0; padding: 0; list-style: none; }
  .famille-piece { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
  .famille-etat { flex: none; font-size: 0.8rem; font-weight: 700; color: var(--parchment-dim); }
  .famille-piece.portee .famille-etat { color: var(--couleur); }
  .famille-piece.sac .famille-etat { color: #7fd66a; }
</style>
