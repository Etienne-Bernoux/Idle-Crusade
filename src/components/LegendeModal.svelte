<!--
  La Légende : la deuxième couche de prestige. Elle rase la première (Gloire,
  Arbre, Échos) et rend des points multiplicatifs, la seule puissance du jeu
  qui n'a pas de plafond.
-->
<script>
  import { PANTHEON_BUY_MODES, SACRE_COST, PANTHEON_MULT, PANTHEON_MULT_SACRE, pantheonRate } from '../lib/legende.js'
  import { DEFAULT_BUY_MODE } from '../lib/economy.js'
  import { fade } from 'svelte/transition'
  import { fermable } from '../lib/modal.js'
  import { formatNumber, formatFine, formatExact } from '../lib/format.js'
  import TroupesLegende from './TroupesLegende.svelte'
  import DeblocageLegende from './DeblocageLegende.svelte'
  import AchatLegendeCarte from './AchatLegendeCarte.svelte'
  import { DEPART_COST } from '../lib/depart-choisi.js'
  import { LEGEND_BIOMES } from '../lib/biomes.js'
  import { DRAGON } from '../lib/dragon.js'

  export let canLegende = false
  export let sacre = false
  export let onSacre = () => {}
  export let departAchete = false
  export let restants = 0
  export let onDepart = () => {}
  export let legendBiomes = []
  export let onBiome = () => {}
  export let dragonAchete = false
  export let onDragon = () => {}
  export let troupes = []
  export let onTroupe = () => {}
  export let pending = 0
  export let legendeDeepest = 0
  export let legendePoints = 0
  export let seuil = 0
  export let serment = null
  export let aDesSceaux = false
  export let rows = []
  export let respecUsed = false
  export let onVoie = () => {}
  export let onRedistribuer = () => {}
  export let onLegende = () => {}
  export let onClose = () => {}

  const NIVEAUX_MAX = 15
  const ONGLETS = [
    { id: 'entrer', label: 'Entrer' },
    { id: 'troupes', label: 'Troupes' },
    { id: 'pantheon', label: 'Panthéon' },
  ]

  let quantite = DEFAULT_BUY_MODE
  let confirmation = false
  let couronnement = false
  let choisie = null
  let onglet = !canLegende && legendePoints > 0 ? 'pantheon' : 'entrer'
  let corps

  $: spent = rows.reduce((s, v) => s + v.level, 0)
  $: qty = PANTHEON_BUY_MODES.find(m => m.id === quantite).qty
  $: lot = qty ?? Math.max(1, legendePoints)

  $: troupe = troupes.find(t => t.id === choisie)
  $: achetable = {
    troupes: troupes.some(t => !t.owned && legendePoints >= t.cost) || (!departAchete && legendePoints >= DEPART_COST)
      || (!dragonAchete && legendePoints >= DRAGON.cost)
      || LEGEND_BIOMES.some(b => !legendBiomes.includes(b.id) && legendePoints >= b.legendCost),
    pantheon: legendePoints > 0,
  }

  function montrer(id) {
    onglet = id
    corps.scrollTop = 0
  }

  function debloquer() {
    onTroupe(choisie)
    choisie = null
  }

  function couronner() {
    couronnement = false
    onSacre()
  }

  function redistribuer() {
    onRedistribuer()
    confirmation = false
  }
</script>

<div class="modal-backdrop" transition:fade={{ duration: 200 }} use:fermable={confirmation || couronnement || choisie ? () => {} : onClose}>
  <div class="modal ecran-legende">
    <div class="entete">
      <div class="modal-title display">✨ Entrer dans la Légende ✨</div>
      <div class="solde">✨ <strong>{formatNumber(legendePoints)}</strong> point{legendePoints > 1 ? 's' : ''} de Légende à placer</div>
      <div class="onglets" role="tablist">
        {#each ONGLETS as o (o.id)}
          <button
            type="button"
            class="onglet"
            id="legende-onglet-{o.id}"
            role="tab"
            aria-selected={onglet === o.id}
            aria-controls="legende-panneau"
            on:click={() => montrer(o.id)}
          >{o.label}{#if achetable[o.id]}<span class="pastille" aria-hidden="true"></span>{/if}</button>
        {/each}
      </div>
    </div>

    <div class="corps" id="legende-panneau" role="tabpanel" aria-labelledby="legende-onglet-{onglet}" bind:this={corps}>
      {#if onglet === 'entrer'}
        {#if canLegende}
          <div class="crusade-gain">
            <span class="crusade-gain-value">+{formatNumber(pending)}</span>
            <span class="crusade-gain-label">✨ Points de Légende</span>
          </div>
          {#if restants}<p class="boss-restants">Bats encore {restants} boss pour que les zones sautées comptent.</p>{/if}
          <div class="niveaux">
            <div class="niveaux-pions" aria-hidden="true">
              {#each Array(Math.min(pending, NIVEAUX_MAX)) as _}<span>⬆️</span>{/each}{#if pending > NIVEAUX_MAX}<span>…</span>{/if}
            </div>
            <div class="niveaux-texte">
              {#each rows as v (v.id)}<span aria-hidden="true">{v.sprite}</span>{/each}
              <strong>+{formatNumber(pending)} niveau{pending > 1 ? 'x' : ''} de Panthéon</strong>
            </div>
          </div>
          <div class="crusade-detail">
            Pour être descendu jusqu'à la zone {legendeDeepest}. Chaque point est un
            <strong>multiplicateur</strong> — c'est la seule puissance qui n'a pas de plafond.
          </div>
          <div class="crusade-columns">
            <div class="crusade-col lost">
              <div class="crusade-col-title">Tu perds</div>
              <ul>
                <li>🪙 Ton or</li>
                <li>🏆 Ta Gloire, l'Arbre et les Échos</li>
                <li>✋ Ton Vœu en cours</li>
                {#if serment}<li>🚩 Ton Serment en cours</li>{/if}
                <li>⚔ Tes troupes et leurs améliorations</li>
                <li>🤝 Tes compagnonnages</li>
                <li>🗺️ Ta progression de zone</li>
                <li>🌿 Ton biome : retour aux Terres de Croisade</li>
              </ul>
            </div>
            <div class="crusade-col kept">
              <div class="crusade-col-title">Tu gardes</div>
              <ul>
                <li>💎 Toutes tes reliques</li>
                {#if aDesSceaux}<li>🚩 Tes Sceaux de Serment</li>{/if}
                <li>✨ Ton Panthéon et tes points</li>
                <li>🗺️ Ton record de profondeur</li>
                {#if troupes.some(t => t.owned)}<li>🌟 Tes 4ᵉˢ étoiles débloquées</li>{/if}
                {#if dragonAchete}<li>🐉 Ton Dragon débloqué, à nourrir de nouveau</li>{/if}
              </ul>
            </div>
          </div>
        {:else}
          <div class="crusade-locked">
            <div class="crusade-locked-icon">🔒</div>
            <p>Bats le boss de la <strong>zone {seuil}</strong> pour entrer dans la Légende.</p>
            <div class="crusade-progress">
              Plus profond atteint : <strong>{legendeDeepest} / {seuil}</strong>
            </div>
            {#if restants}<p class="boss-restants">Bats encore {restants} boss pour que les zones sautées comptent.</p>{/if}
          </div>
        {/if}
      {:else if onglet === 'troupes'}
        <TroupesLegende rows={troupes} points={legendePoints} onChoisir={id => choisie = id}>
          <AchatLegendeCarte classe="dragon" titre="🐉 Le Dragon" cost={DRAGON.cost}
            description="Un œuf qui éclot en avalant tes boss. Chaque boss avalé multiplie les dégâts de toute ton armée, et son souffle enflamme l'ennemi. À toi pour toujours."
            owned={dragonAchete} points={legendePoints} onAcheter={onDragon} />
          <AchatLegendeCarte classe="depart-choisi" titre="🧭 Le départ choisi" cost={DEPART_COST}
            description="À chaque nouveau départ, tu choisis ta zone, jusqu'à ton record moins 5. À toi pour toujours."
            owned={departAchete} points={legendePoints} onAcheter={onDepart} />
          {#each LEGEND_BIOMES as b (b.id)}
            <AchatLegendeCarte classe="biome-{b.id}" titre="{b.sprite} {b.name}" cost={b.legendCost}
              description="Un biome de plus au départ d'une Croisade, le plus dur de tous. Chaque ennemi y annonce ses attaques. À toi pour toujours."
              owned={legendBiomes.includes(b.id)} points={legendePoints} onAcheter={() => onBiome(b.id)} />
          {/each}
        </TroupesLegende>
      {:else}
        <div class="biome-picker">
          <div class="buy-modes">
            {#each PANTHEON_BUY_MODES as m (m.id)}
              <button
                class="buy-mode"
                class:active={quantite === m.id}
                aria-pressed={quantite === m.id}
                on:click={() => quantite = m.id}
              >{m.label}</button>
            {/each}
          </div>
          <div class="voies">
            {#each rows as v (v.id)}
              <button
                class="biome-option"
                disabled={legendePoints < lot}
                on:click={() => onVoie(v.id, quantite)}
              >
                <span class="biome-option-icon">{v.sprite}</span>
                <span class="biome-option-body">
                  <span class="biome-option-name">
                    {v.name}
                    {#if v.level > 0}<span class="biome-option-tag">niveau {formatNumber(v.level)}</span>{/if}
                  </span>
                  <span class="biome-option-desc">×{formatFine(v.mult)} {v.desc} (×{formatExact(pantheonRate(sacre))} par niveau)</span>
                </span>
                <span class="biome-option-gain">+{formatNumber(lot)} ✨</span>
              </button>
            {/each}
          </div>
          <div class="biome-picker-next">
            Tout miser sur une voie fait aller plus loin que partager ses points entre toutes.
          </div>
          <div class="sacre-offre">
            <AchatLegendeCarte classe="le-sacre" titre="👑 Le Sacre" cost={SACRE_COST}
              description="Chaque niveau du Panthéon compte ×{formatExact(PANTHEON_MULT_SACRE)} au lieu de ×{formatExact(PANTHEON_MULT)}. Et ton jeu change de visage : filet d'or, lueur violette, armée couronnée. À toi pour toujours."
              owned={sacre} points={legendePoints} fenetre onAcheter={() => couronnement = true} />
          </div>
          <button class="modal-btn ghost respec" disabled={respecUsed || spent < 1} on:click={() => confirmation = true}>
            ↺ Redistribuer mes points
          </button>
          <div class="respec-note">
            {respecUsed ? 'Déjà fait : de retour à ta prochaine entrée dans la Légende.' : 'Une seule fois par Légende.'}
          </div>
        </div>
      {/if}
    </div>

    <div class="modal-actions pied">
      <button class="modal-btn ghost" on:click={() => onClose()}>Fermer</button>
      {#if canLegende && onglet === 'entrer'}
        <button class="modal-btn primary" on:click={onLegende}>Entrer dans la Légende</button>
      {/if}
    </div>
  </div>
</div>

{#if confirmation}
  <div class="modal-backdrop" transition:fade={{ duration: 200 }} use:fermable={() => confirmation = false}>
    <div class="modal confirmation">
      <div class="modal-title display">↺ Redistribuer tes points ?</div>
      <p>
        Les quatre voies retombent au niveau 0 et tu récupères
        <strong>{formatNumber(spent)} point{spent > 1 ? 's' : ''}</strong>.
      </p>
      <p>C'est la seule redistribution de cette Légende.</p>
      <div class="modal-actions">
        <button class="modal-btn ghost" on:click={() => confirmation = false}>Annuler</button>
        <button class="modal-btn primary" on:click={redistribuer}>Redistribuer</button>
      </div>
    </div>
  </div>
{/if}

{#if couronnement}
  <div class="modal-backdrop" transition:fade={{ duration: 200 }} use:fermable={() => couronnement = false}>
    <div class="modal confirmation couronnement">
      <div class="modal-title display">👑 Le Sacre</div>
      <p>
        Chaque niveau du Panthéon comptera <strong>×{formatExact(PANTHEON_MULT_SACRE)}</strong>,
        et ton écran de jeu portera le sacre.
      </p>
      <p>
        <strong>{formatNumber(SACRE_COST)} points de Légende</strong>, dépensés pour de bon :
        la redistribution ne les rend pas.
      </p>
      <div class="modal-actions">
        <button class="modal-btn ghost" on:click={() => couronnement = false}>Annuler</button>
        <button class="modal-btn primary" on:click={couronner}>Débloquer</button>
      </div>
    </div>
  </div>
{/if}

{#if troupe}
  <DeblocageLegende {troupe} onAnnuler={() => choisie = null} onDebloquer={debloquer} />
{/if}

<style>
  .modal.ecran-legende {
    display: flex;
    flex-direction: column;
    max-width: 920px;
    height: min(90vh, 720px);
    padding: 0;
    overflow: hidden;
  }
  .entete { padding: 14px 14px 0; border-bottom: 1px solid var(--leather); }
  .entete .modal-title { margin-bottom: 4px; font-size: 1.2rem; }
  .solde { margin-bottom: 8px; color: var(--gold); }
  .onglets { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; }
  .onglet {
    position: relative;
    min-height: 44px;
    padding: 4px 2px;
    font-family: 'Cinzel', serif;
    font-size: 0.9rem;
    color: var(--parchment-dim);
    background: rgba(0, 0, 0, 0.25);
    border: 1px solid var(--leather);
    border-bottom: none;
    border-radius: 6px 6px 0 0;
    cursor: pointer;
  }
  .onglet[aria-selected='true'] {
    color: var(--bg-deep);
    font-weight: 700;
    background: linear-gradient(to bottom, var(--gold), #b8912c);
    border-color: var(--gold);
  }
  .pastille {
    position: absolute;
    top: 6px;
    right: 6px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--blood-bright);
  }
  .corps { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 12px 14px; }
  .pied { margin-top: 0; padding: 10px 14px; border-top: 1px solid var(--leather); }
  .biome-picker { margin-top: 0; }
  .biome-option-tag { white-space: nowrap; }
  .voies { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
  @media (min-width: 700px) {
    .voies { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  }
  @media (max-width: 560px) {
    .modal.ecran-legende { height: 90vh; }
    .entete { padding: 10px 8px 0; }
    .entete .modal-title { font-size: 1rem; }
    .corps { padding: 10px; }
    .pied { flex-wrap: nowrap; padding: 8px; }
    .pied .modal-btn { padding: 8px; }
    .pied .ghost:not(:only-child) { flex: 0 0 auto; }
  }
  @media (max-width: 380px) {
    .entete .modal-title { font-size: 0.9rem; letter-spacing: 0; }
  }
  @media (max-height: 500px) {
    .modal.ecran-legende { height: calc(100vh - 16px); max-height: calc(100vh - 16px); }
    .entete { padding-top: 6px; }
    .entete .modal-title { display: none; }
    .solde { margin-bottom: 4px; }
    .corps { padding: 6px 10px; }
    .pied { padding: 6px; }
  }
  .boss-restants { margin-bottom: 10px; text-align: center; color: var(--gold); }
  .buy-modes { padding: 0; border-bottom: none; }
  .buy-mode { min-height: 44px; }
  .sacre-offre { margin-top: 10px; }
  .respec { margin-top: 10px; }
  .respec-note { font-size: 0.75rem; text-align: center; color: var(--parchment-dim); }
  .niveaux { margin-bottom: 12px; }
  .niveaux-pions { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px; font-size: 1.1rem; }
  .niveaux-texte { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px; font-size: 0.95rem; color: var(--gold); }
</style>
