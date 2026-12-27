<script>
  import Sceau from './Sceau.svelte'
  import { NOMS_OISEAUX } from '../lib/banniere.js'
  import { VISITEURS } from '../lib/visiteur.js'
  import { SERMENTS, SERMENT_IDS, MATIERES, noeudsManquants, prochaineCible, sceauDe, sermentsEnVue, sermentsOuverts } from '../lib/serments.js'

  export let sceaux = {}
  export let treeNodes = []
  export let choix = null
  export let jurable = true
  export let titre = true

  $: ouverts = sermentsOuverts(treeNodes)
  $: manquants = noeudsManquants(treeNodes)
  $: actifs = jurable && ouverts
  $: lignes = SERMENT_IDS.map(id => ({ ...SERMENTS[id], ...sceauDe(sceaux, id) }))
    .filter(s => ouverts || s.niveau > 0)
</script>

{#if sermentsEnVue(treeNodes, sceaux)}
  <div class="serments">
    {#if titre}<div class="serments-titre">Serments de Croisade</div>{/if}
    <div class="serments-intro">
      {#if ouverts}
        Jure une règle et une zone à atteindre. Si tu réussis, ton armée porte un Sceau pour toujours.
      {:else}
        🔒 Finis l'Arbre de Gloire pour jurer un Serment : encore {manquants} nœud{manquants > 1 ? 's' : ''}.
      {/if}
    </div>
    {#if actifs}
      <button class="serment-choix aucun" class:picked={choix === null} on:click={() => choix = null}>Aucun Serment</button>
    {/if}
    {#each lignes as s (s.id)}
      <svelte:element this={actifs ? 'button' : 'div'} class="serment-choix" class:picked={actifs && choix === s.id}
        style:--serment={s.couleur} on:click={actifs ? () => choix = s.id : null}
        aria-pressed={actifs ? choix === s.id : null}>
        <Sceau id={s.id} niveau={s.niveau} etoiles={s.etoiles} taille={64} />
        <span class="serment-texte">
          <span class="serment-titre">{s.name}</span>
          <span class="serment-regle">{s.regle}</span>
          <span class="serment-oiseau">{VISITEURS[s.oiseau].sprite} Son Sceau te laisse garder {NOMS_OISEAUX[s.oiseau]} sur ta bannière.</span>
          <span class="serment-paliers">
            {#each s.cibles as cible, i (cible)}
              <span class="serment-palier" class:gagne={s.niveau > i} class:vise={s.niveau === i}>
                <Sceau id={s.id} niveau={s.niveau > i ? i + 1 : 0} taille={24} />
                zone {cible}
              </span>
            {/each}
          </span>
          <span class="serment-record">
            {#if s.niveau > 0}{s.sceau}, {MATIERES[s.niveau - 1]}. Ton record : zone {s.record}.{/if}
            {#if actifs}{s.niveau === s.cibles.length ? 'À battre' : 'À atteindre'} : zone {prochaineCible(s.id, s.record)}.{/if}
          </span>
        </span>
      </svelte:element>
    {/each}
  </div>
{/if}

<style>
  .serments { display: flex; flex-direction: column; gap: 8px; margin-top: 18px; text-align: left; }
  .serments-titre { font-family: 'Cinzel', serif; font-size: 1rem; color: var(--gold); text-align: center; }
  .serments-intro { font-size: 0.9rem; color: var(--parchment-dim); text-align: center; }
  .serment-choix {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 48px;
    padding: 10px 12px;
    font-family: 'EB Garamond', Georgia, serif;
    font-size: 0.95rem;
    text-align: left;
    color: var(--parchment);
    background: linear-gradient(to right, color-mix(in srgb, var(--serment, #5a3920) 28%, transparent), rgba(0, 0, 0, 0.3));
    border: 2px solid var(--leather);
    border-radius: 6px;
  }
  button.serment-choix { cursor: pointer; }
  button.serment-choix:hover { border-color: var(--leather-light); }
  .serment-choix.picked { border-color: var(--gold); box-shadow: 0 0 12px rgba(212, 175, 55, 0.45); }
  .aucun { justify-content: center; }
  .serment-texte { display: flex; flex: 1; flex-direction: column; gap: 6px; min-width: 0; }
  .serment-titre { font-family: 'Cinzel', serif; font-weight: 700; }
  .serment-regle, .serment-oiseau, .serment-record { font-size: 0.88rem; line-height: 1.25; }
  .serment-record { color: var(--gold); }
  .serment-paliers { display: flex; flex-wrap: wrap; gap: 4px 12px; }
  .serment-palier { display: flex; align-items: center; gap: 4px; font-size: 0.85rem; color: var(--parchment-dim); }
  .serment-palier.vise { color: var(--parchment); font-weight: 600; }
  .serment-palier.gagne { color: var(--gold); }
</style>
