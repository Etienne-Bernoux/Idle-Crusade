<script>
  import { fade } from 'svelte/transition'
  import { fermable } from '../lib/modal.js'
  import { formatNumber, formatExact } from '../lib/format.js'
  import { FORCE_RYTHME } from '../lib/rythme.js'
  import RankStars from './RankStars.svelte'
  import DeblocageLegende from './DeblocageLegende.svelte'

  export let rows = []
  export let gold = 0
  export let frappe = { niveau: 0, max: 0, degats: 0, prix: null, lot: null }
  export let crans = []
  export let part = 0
  export let points = 0
  export let legendeConnue = false
  export let onEtoile = () => {}
  export let onFrappe = () => {}
  export let onTrain = () => {}
  export let onFrappeMax = () => {}
  export let onTrainMax = () => {}
  export let onClose = () => {}

  let choisie = null

  $: ligne = rows.find(t => t.id === choisie)

  function debloquer() {
    onEtoile(ligne.legende.id)
    choisie = null
  }
</script>

<div class="modal-backdrop" transition:fade={{ duration: 200 }} use:fermable={choisie ? () => {} : onClose}>
  <div class="modal wide">
    <div class="modal-title display">⚒ Améliorer les troupes</div>
    <div class="scope-note">
      Payé en <strong>or</strong> · entraînement <strong>remis à zéro par la Croisade</strong>
    </div>
    {#if legendeConnue}
      <div class="scope-note">La 4ᵉ étoile, payée en points de Légende, reste après Croisade et Légende : elle se rallume à trois étoiles.</div>
    {/if}
    <div class="forge-gloire">🪙 {formatNumber(gold)} disponible{#if legendeConnue}&ensp;·&ensp;✨ {formatNumber(points)} point{points > 1 ? 's' : ''} de Légende{/if}</div>

    <div class="barracks-frappe">
      <span class="barracks-frappe-icone">🗡️</span>
      <span class="barracks-frappe-corps">
        <span class="barracks-name">Frappe</span>
        <span class="barracks-frappe-degats">
          {formatNumber(Math.round(frappe.degats))} dégâts par clic · niveau {frappe.niveau}/{frappe.max}
        </span>
        <span class="barracks-frappe-degats">Gardée à la Croisade et à la Légende</span>
      </span>
      {#if frappe.prix !== null}
        <div class="barracks-actions barracks-frappe-actions">
          <button class="barracks-buy barracks-frappe-buy" disabled={gold < frappe.prix} on:click={() => onFrappe()}>
            <span class="barracks-kind-icon">⚒</span>
            <span class="barracks-kind-name">Aiguiser</span>
            <span class="barracks-kind-price">🪙 {formatNumber(frappe.prix)}</span>
          </button>
          <button class="barracks-buy barracks-max" disabled={!frappe.lot} on:click={() => onFrappeMax()}>
            <span class="barracks-kind-name">⏫ Max</span>
            {#if frappe.lot}
              <span class="barracks-kind-price">🪙 {formatNumber(frappe.lot.cost)}</span>
              <span class="barracks-gain">+{formatNumber(frappe.lot.levels)} niveau{frappe.lot.levels > 1 ? 'x' : ''}</span>
            {/if}
          </button>
        </div>
      {:else}
        <span class="barracks-frappe-max">⚔ Affûtée à fond</span>
      {/if}
    </div>

    <div class="barracks-list">
      {#each rows as t (t.id)}
        {@const offre = t.price === null && t.etoile === 'missing'}
        <div class="barracks-troop" data-troop={t.id} data-rang={t.rank} data-etoile={t.etoile}>
          <img src={t.spriteUrl} alt="" class="barracks-sprite" />
          <div class="barracks-head">
            <span class="barracks-name">{t.troop}</span>
            <span class="barracks-mult" title="Force de la troupe : entraînement, paliers et compagnonnage">×{formatExact(t.mult)}</span>
            <span class="barracks-count">{formatNumber(t.count)} recruté{t.count > 1 ? 's' : ''}{#if t.nextAt}&nbsp;· ×2 à {formatNumber(t.nextAt)}{/if}</span>
          </div>
          <div class="barracks-role">
            <span class="barracks-role-name">{t.sprite} {t.name}</span>
            <RankStars rank={t.rank} fourth={t.etoile} size={13} />
          </div>
          <div class="barracks-effect">{t.effect ?? t.desc}</div>
          <div class="barracks-pips" role="img" aria-label="Entraînement {t.level} sur {t.pips.length}">
            {#each t.pips as pip}<span class="pip" class:done={pip.done} class:star={pip.star}></span>{/each}
            {#if t.etoile}<span class="pip star fourth {t.etoile}"></span>{/if}
          </div>
          <div class="barracks-next">
            {#if t.next}
              ★ dans <strong>{t.next.missing}</strong> : <strong>{t.next.name}</strong>. {t.next.effect}, et son rôle rapporte +{t.next.roleGain}&#8239;%
            {:else if offre}
              ★ 4ᵉ étoile : <strong>{t.legende.name}</strong>, costume {t.legende.skin}. {t.legende.desc}
            {:else if t.etoile === 'awake'}
              ★ <strong>{t.legende.name}</strong> : {t.legende.desc}
            {:else}
              Rôle au sommet
            {/if}
            {#if t.etoile === 'asleep'}
              <div class="barracks-sommeil">💤 {t.legende.name} acquise : la 4ᵉ étoile s'allume aux trois étoiles.</div>
            {/if}
          </div>
          <div class="barracks-actions barracks-troop-actions">
            <button class="barracks-buy barracks-train" class:evolves={offre || t.next?.missing === 1} class:legendaire={offre}
              disabled={offre ? points < t.legende.cost : !t.affordable} on:click={() => offre ? choisie = t.id : onTrain(t.id)}>
              {#if offre}
                <span class="barracks-kind-name">★ Faire évoluer</span>
                <span class="barracks-kind-price">✨ {formatNumber(t.legende.cost)} points de Légende</span>
              {:else if t.price === null}
                <span class="barracks-kind-name">Entraînement au maximum</span>
              {:else}
                <span class="barracks-kind-name">{t.next.missing === 1 ? '★ Faire évoluer' : '⚒ Entraîner'}</span>
                <span class="barracks-kind-price">🪙 {formatNumber(t.price)}</span>
                <span class="barracks-gain">Force +{t.gain}&#8239;%</span>
              {/if}
            </button>
            {#if t.price !== null}
              <button class="barracks-buy barracks-max" disabled={!t.lot} on:click={() => onTrainMax(t.id)}>
                <span class="barracks-kind-name">⏫ Max</span>
                {#if t.lot}
                  <span class="barracks-kind-price">🪙 {formatNumber(t.lot.cost)}</span>
                  <span class="barracks-gain">+{formatNumber(t.lot.levels)} niveau{t.lot.levels > 1 ? 'x' : ''}</span>
                {/if}
              </button>
            {/if}
          </div>
        </div>
      {/each}
    </div>

    <div class="tambour-carte">
      <div class="tambour-titre"><span class="barracks-name">🥁 Tambour de guerre</span>
        <span class="barracks-frappe-degats">En rythme : ×{FORCE_RYTHME}, et jusqu'à {part}&#8239;% du coup de ton armée</span></div>
      <div class="tambour-crans">
        {#each crans as c (c.id)}
          <div class="tambour-cran" class:ferme={!c.ouvert} data-cran={c.id}>
            <span class="tambour-sprite">{c.ouvert ? c.sprite : '🔒'}</span>
            <span class="tambour-nom">{c.name}</span>
            <span class="tambour-desc">{c.ouvert ? c.desc : `Bats le boss de la zone ${c.zone}`}</span>
          </div>
        {/each}
      </div>
    </div>

    <div class="modal-actions">
      <button class="modal-btn ghost" on:click={() => onClose()}>Fermer</button>
    </div>
  </div>
</div>

{#if ligne}
  <DeblocageLegende troupe={ligne.legende} onAnnuler={() => choisie = null} onDebloquer={debloquer} />
{/if}

<style>
  .barracks-frappe {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 14px;
    padding: 10px;
    text-align: left;
    border: 1px solid var(--gold);
    border-radius: 4px;
    background: rgba(212, 175, 55, 0.08);
  }
  .barracks-frappe-icone { font-size: 1.6rem; }
  .barracks-frappe-corps { display: flex; flex-direction: column; gap: 2px; }
  .barracks-frappe-degats { font-size: 0.8rem; color: var(--parchment-dim); }
  .barracks-frappe-max { margin-left: auto; font-size: 0.8rem; color: var(--gold); }
  .barracks-frappe-actions { margin-left: auto; min-width: 170px; }
  .tambour-carte { margin-top: 14px; padding: 10px; text-align: left; border: 1px solid var(--gold); border-radius: 4px; background: rgba(212, 175, 55, 0.08); }
  .tambour-titre { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; margin-bottom: 8px; }
  .tambour-crans { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
  .tambour-cran { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 7px 5px; text-align: center; border: 1px solid var(--gold); border-radius: 3px; background: rgba(0, 0, 0, 0.3); }
  .tambour-cran.ferme { opacity: 0.65; border-color: var(--leather-light); border-style: dashed; }
  .tambour-sprite { font-size: 1.3rem; }
  .tambour-nom { font-family: 'Cinzel', serif; font-size: 0.76rem; }
  .tambour-desc { font-size: 0.76rem; line-height: 1.2; color: var(--parchment-dim); }
  .barracks-list { display: flex; flex-direction: column; gap: 10px; text-align: left; }
  .barracks-troop {
    display: grid;
    grid-template-columns: 56px minmax(0, 1fr) 190px;
    grid-template-areas:
      'sprite head buy'
      'sprite role buy'
      'sprite effect buy'
      'pips pips pips'
      'next next next';
    column-gap: 12px;
    row-gap: 3px;
    padding: 10px 12px;
    background: rgba(0, 0, 0, 0.25);
    border: 1px solid var(--leather);
    border-radius: 3px;
  }
  .barracks-troop[data-rang='3'] { border-color: var(--gold); }
  .barracks-sprite { grid-area: sprite; align-self: center; width: 56px; height: 56px; image-rendering: pixelated; }
  .barracks-head { grid-area: head; display: flex; align-items: baseline; flex-wrap: wrap; gap: 0 10px; }
  .barracks-name { font-family: 'Cinzel', serif; font-size: 0.95rem; }
  .barracks-mult {
    font-family: 'Cinzel', serif;
    font-weight: 700;
    color: var(--gold);
    text-shadow: 0 0 8px rgba(212, 175, 55, 0.5);
  }
  .barracks-count { font-size: 0.8rem; color: var(--parchment-dim); }
  .barracks-role { grid-area: role; display: flex; align-items: center; gap: 8px; }
  .barracks-role-name { font-family: 'Cinzel', serif; font-size: 0.9rem; color: var(--gold); }
  .barracks-effect { grid-area: effect; font-size: 0.9rem; line-height: 1.25; }
  .barracks-troop[data-etoile='awake'] { border-color: var(--etoile-legende); }
  .barracks-pips { grid-area: pips; display: flex; align-items: center; gap: 4px; margin-top: 6px; }
  .pip { flex: 1; height: 7px; border-radius: 2px; background: rgba(232, 217, 184, 0.16); }
  .pip.done { background: var(--gold); }
  .pip.star {
    flex: 0 0 17px;
    height: 17px;
    border-radius: 0;
    background: rgba(232, 217, 184, 0.35);
    clip-path: polygon(50% 0, 63% 34%, 100% 38%, 72% 62%, 81% 100%, 50% 79%, 19% 100%, 28% 62%, 0 38%, 37% 34%);
  }
  .pip.star.done { background: var(--gold); }
  .pip.star.fourth { background: rgba(199, 125, 255, 0.3); }
  .pip.star.fourth.asleep { background: rgba(199, 125, 255, 0.6); }
  .pip.star.fourth.awake { background: var(--etoile-legende); }
  .barracks-sommeil { color: var(--etoile-legende); }
  .barracks-next { grid-area: next; font-size: 0.85rem; line-height: 1.3; color: var(--parchment-dim); }
  .barracks-next strong { color: var(--parchment); }
  .barracks-buy {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 44px;
    padding: 8px 14px;
    font-family: 'EB Garamond', Georgia, serif;
    color: var(--parchment);
    background: linear-gradient(to bottom, var(--leather-light), var(--leather));
    border: 1px solid var(--gold);
    border-radius: 3px;
    cursor: pointer;
  }
  .barracks-actions { display: flex; flex-direction: column; gap: 6px; }
  .barracks-troop-actions { grid-area: buy; align-self: center; }
  .barracks-frappe-buy, .barracks-train, .barracks-max { flex-wrap: wrap; gap: 2px 8px; }
  .barracks-train.evolves:not(:disabled) { box-shadow: 0 0 14px rgba(255, 215, 90, 0.65); }
  .barracks-train.legendaire { border-color: var(--etoile-legende); }
  .barracks-train.legendaire:not(:disabled) { box-shadow: 0 0 14px rgba(199, 125, 255, 0.7); }
  .barracks-buy:hover:not(:disabled) { filter: brightness(1.25); }
  .barracks-buy:disabled { opacity: 0.55; cursor: not-allowed; border-color: var(--leather-light); }
  .barracks-kind-icon { font-size: 1.1rem; }
  .barracks-kind-name { font-family: 'Cinzel', serif; font-size: 0.85rem; text-align: center; }
  .barracks-gain { flex-basis: 100%; font-size: 0.8rem; text-align: center; }
  .barracks-kind-price { font-size: 0.9rem; color: var(--gold); white-space: nowrap; }

  .modal-actions {
    position: sticky;
    bottom: -24px;
    margin: 22px -24px -24px;
    padding: 12px 24px;
    background: var(--bg);
    border-top: 1px solid var(--leather-light);
  }

  @media (max-width: 560px) {
    .modal-actions { bottom: -16px; margin: 16px -14px -16px; padding: 10px 14px; }
  }

  @media (max-width: 640px) {
    .barracks-frappe { flex-wrap: wrap; }
    .barracks-frappe-actions { margin-left: 0; flex-basis: 100%; }
    .barracks-actions { flex-direction: row; }
    .barracks-actions > .barracks-buy { flex: 1 1 0; min-width: 0; padding: 6px 8px; }
    .tambour-crans { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .barracks-troop {
      grid-template-columns: 44px minmax(0, 1fr);
      grid-template-areas:
        'sprite head'
        'sprite role'
        'effect effect'
        'pips pips'
        'next next'
        'buy buy';
      column-gap: 10px;
      padding: 9px 10px;
    }
    .barracks-sprite { width: 44px; height: 44px; }
    .barracks-troop-actions { align-self: stretch; margin-top: 5px; }
  }
</style>
