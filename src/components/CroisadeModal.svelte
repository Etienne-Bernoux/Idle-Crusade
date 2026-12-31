<!--
  La Croisade : le prestige de premier niveau. On y choisit aussi où repartir
  (biome) et sous quel Vœu — deux décisions qui n'engagent que le run suivant,
  d'où les `pendingXxx` liés au parent plutôt qu'un état local.
-->
<script>
  import { gloireMarche } from '../lib/route.js'
  import { VOEU_GLOIRE_MULT } from '../lib/voeux.js'
  import { fade } from 'svelte/transition'
  import { fermable } from '../lib/modal.js'
  import { formatNumber, formatExact } from '../lib/format.js'
  import SermentPicker from './SermentPicker.svelte'
  import ChoixDepart from './ChoixDepart.svelte'
  import { SERMENTS, sceauxGagnes, sermentTenu, sermentsEnVue, sermentsOuverts, noeudsManquants } from '../lib/serments.js'

  export let canPrestige = false
  export let pending = 0
  export let wavesCleared = 0
  export let zonesCleared = 0
  export let zonesBattues = 0
  export let zonesForcees = 0
  export let biomeInfo = {}
  export let gold = 0
  export let deepestEver = 0
  export let biomes = []
  export let voeuRows = []
  export let upcomingBiome = null
  export let biome = null
  export let pendingBiome = null
  export let pendingVoeu = null
  export let pendingAvantGarde = false
  export let pendingSerment = null
  export let serment = null
  export let sceaux = {}
  export let treeNodes = []
  export let zonesVaincues = 0
  export let departAchete = false
  export let choixDepart = {}
  export let onZone = () => {}
  export let restants = 0
  export let avantGardeZone = 1
  export let avantGardeNom = ''
  export let seuil = 0
  export let zoneSeuil = ''
  export let achats = []
  export let featPct = 0

  const ACHATS_MAX = 4
  export let onPrestige = () => {}
  export let onClose = () => {}

  $: biomeChoisi = biomes.find(b => b.picked)?.name ?? ''
  $: departChoisi = !departAchete && avantGardeZone > 1 ? ` · zone ${pendingAvantGarde ? avantGardeZone : 1}` : ''
  $: voeuChoisi = voeuRows.find(v => v.picked)?.name ?? 'Aucun Vœu'
  $: avecVoeux = voeuRows.some(v => v.unlocked)
  $: sermentChoisi = pendingSerment
    ? SERMENTS[pendingSerment].name
    : sermentsOuverts(treeNodes) ? 'Aucun Serment' : `🔒 encore ${noeudsManquants(treeNodes)} nœuds`
</script>

<div class="modal-backdrop" transition:fade={{ duration: 200 }} use:fermable={onClose}>
  <div class="modal croisade">
    <div class="modal-title display">⚔ Partir en Croisade ⚔</div>

    <div class="croisade-corps">
      {#if canPrestige}
        <div class="crusade-gain">
          <span class="crusade-gain-value">+{formatNumber(pending)}</span>
          <span class="crusade-gain-label">🏆 Points de Gloire</span>
        </div>
        {#if restants}
          <p class="boss-restants">Bats encore {restants} boss pour que les zones sautées comptent.</p>
        {/if}
        <div class="crusade-detail">
          Pour {formatNumber(wavesCleared)} vagues vaincues sur {zonesCleared} zone{zonesCleared > 1 ? 's' : ''}{#if biomeInfo.hpMult > 1}
          dans les {biomeInfo.name}{/if}.
          {#if featPct > 0 && zonesBattues > 0}
            <div class="crusade-marche">🏆 Exploit : {zonesBattues} boss vaincu{zonesBattues > 1 ? 's' : ''}, soit +{formatExact(featPct * zonesBattues)}&#8239;% de Gloire.</div>
          {/if}
          {#if zonesForcees > 0}
            <div class="crusade-marche">Marche forcée : {zonesForcees} zone{zonesForcees > 1 ? 's' : ''} franchie{zonesForcees > 1 ? 's' : ''} sur {zonesBattues}, soit +{Math.round((gloireMarche(zonesForcees, zonesBattues) - 1) * 100)}&#8239;% de Gloire.</div>
          {/if}
          {#if serment}
            <div class="crusade-serment">
              {#if sermentTenu(serment, zonesVaincues)}
                {SERMENTS[serment.id].name} : tenu !
              {:else}
                {SERMENTS[serment.id].name} : il faut vaincre la zone {serment.cible}. Partir maintenant, c'est le manquer, sans rien perdre d'autre.
              {/if}
            </div>
          {/if}
          {#if pendingBiome !== biome && !pendingSerment}
            <em>Le biome choisi s'appliquera quand tu partiras.</em>
          {:else if !achats.length}
            Va plus loin pour en gagner plus.
          {/if}
        </div>
        {#if achats.length}
          <div class="achats">
            <div class="achats-titre">Maintenant à ta portée · {achats.length}</div>
            <ul class="achats-liste">
              {#each achats.slice(0, ACHATS_MAX) as a (a.id)}
                <li class="achat" style:--achat-color={a.color}>
                  <span class="achat-sprite">{a.sprite}{#if a.echo}<span class="achat-echo">∞</span>{/if}</span>
                  <span class="achat-texte"><span class="achat-nom">{a.name}</span><span class="achat-effet">{a.desc}</span></span>
                </li>
              {/each}
            </ul>
            {#if achats.length > ACHATS_MAX}
              <details class="achats-reste">
                <summary>et {achats.length - ACHATS_MAX} autre{achats.length - ACHATS_MAX > 1 ? 's' : ''}</summary>
                <ul class="achats-liste">
                  {#each achats.slice(ACHATS_MAX) as a (a.id)}
                    <li class="achat" style:--achat-color={a.color}>
                      <span class="achat-sprite">{a.sprite}{#if a.echo}<span class="achat-echo">∞</span>{/if}</span>
                      <span class="achat-texte"><span class="achat-nom">{a.name}</span><span class="achat-effet">{a.desc}</span></span>
                    </li>
                  {/each}
                </ul>
              </details>
            {/if}
          </div>
        {/if}
        <div class="crusade-columns">
          <div class="crusade-col lost">
            <div class="crusade-col-title">Tu perds</div>
            <ul>
              <li>🪙 Ton or ({formatNumber(gold)})</li>
              <li>⚔ Toutes tes troupes</li>
              <li>⚒ Les améliorations de troupes</li>
              <li>🤝 Tes compagnonnages</li>
              <li>🗺️ Ta progression de zone</li>
            </ul>
          </div>
          <div class="crusade-col kept">
            <div class="crusade-col-title">Tu gardes</div>
            <ul>
              <li>🏆 Ta Gloire et ton Arbre</li>
              <li>💎 Tes reliques (équipées incluses)</li>
              <li>⚔ Le compte de tes Croisades</li>
              {#if sceauxGagnes(sceaux).length}<li>🚩 Tes Sceaux de Serment</li>{/if}
            </ul>
          </div>
        </div>
        {#if sermentsEnVue(treeNodes, sceaux)}
          <details class="croisade-section section-serments">
            <summary><span class="section-nom">Serments</span><span class="section-choix">{sermentChoisi}</span></summary>
            <SermentPicker {sceaux} {treeNodes} titre={false} bind:choix={pendingSerment} />
          </details>
        {/if}
        {#if pendingSerment}
          <div class="crusade-seul">Un Serment se jure seul : tu repars de la zone 1, dans les Terres de Croisade, sans Vœu.{#if departAchete} Le départ choisi attendra la fin du Serment.{/if}</div>
        {:else}
          {#if departAchete}
            <ChoixDepart {...choixDepart} {onZone} />
          {/if}
          <div class="biome-picker">
            <details class="croisade-section section-biomes">
              <summary><span class="section-nom">Où repartir</span><span class="section-choix">{biomeChoisi}{departChoisi}</span></summary>
              <div class="section-corps">
                {#each biomes as b (b.id)}
                  <button
                    class="biome-option"
                    class:picked={b.picked}
                    disabled={!b.unlocked}
                    on:click={() => pendingBiome = b.id}
                  >
                    <span class="biome-option-icon">{b.sprite}</span>
                    <span class="biome-option-body">
                      <span class="biome-option-name">
                        {b.name}
                        {#if b.current}<span class="biome-option-tag">actuel</span>{/if}
                      </span>
                      {#if b.unlocked}
                        <span class="biome-option-rule">{b.ruleName} — {b.ruleDesc}</span>
                        <span class="biome-option-desc">{b.desc}</span>
                      {:else}
                        <span class="biome-option-desc">
                          {#if b.legendCost}
                            🔒 S'achète {formatNumber(b.legendCost)} points de Légende, à l'écran Légende
                          {:else}
                            🔒 Bats le boss de la zone {b.unlockAtZone} pour l'ouvrir
                          {/if}
                        </span>
                      {/if}
                    </span>
                    {#if b.unlocked && b.rewardMult > 1}
                      <span class="biome-option-gain">🏆 ×{String(b.rewardMult).replace('.', ',')}</span>
                    {/if}
                  </button>
                {/each}
                {#if !departAchete && avantGardeZone > 1}
                  <div class="biome-picker-title" style="margin-top:12px">D'où repartir ?</div>
                  <button class="biome-option depart-option" class:picked={!pendingAvantGarde} on:click={() => pendingAvantGarde = false}>
                    <span class="biome-option-icon">🚩</span>
                    <span class="biome-option-body">
                      <span class="biome-option-name">Zone 1</span>
                      <span class="biome-option-desc">Toute la route, toute la Gloire.</span>
                    </span>
                  </button>
                  <button class="biome-option depart-option" class:picked={pendingAvantGarde} on:click={() => pendingAvantGarde = true}>
                    <span class="biome-option-icon">🐎</span>
                    <span class="biome-option-body">
                      <span class="biome-option-name">Avant-garde : zone {avantGardeZone}, {avantGardeNom}</span>
                      <span class="biome-option-rule">⏩ Tu sautes {avantGardeZone - 1} zones et tu gardes leur or.</span>
                      <span class="biome-option-desc">Leurs vagues ne comptent pas pour la Gloire : la Croisade est plus courte et rapporte moins.</span>
                    </span>
                  </button>
                {/if}
                {#if upcomingBiome}
                  <div class="biome-picker-next">
                    Prochain : {upcomingBiome.sprite} {upcomingBiome.name} — boss de la zone {upcomingBiome.unlockAtZone}
                    (record : {deepestEver})
                  </div>
                {/if}
              </div>
            </details>
            {#if avecVoeux}
              <details class="croisade-section section-voeux">
                <summary><span class="section-nom">Pierre de Vœu</span><span class="section-choix">{voeuChoisi}</span></summary>
                <div class="section-corps">
                  <div class="biome-picker-title">Une règle changée contre un renoncement</div>
                  <button
                    class="biome-option"
                    class:picked={pendingVoeu === null}
                    on:click={() => pendingVoeu = null}
                  >
                    <span class="biome-option-icon">·</span>
                    <span class="biome-option-body">
                      <span class="biome-option-name">Aucun Vœu</span>
                      <span class="biome-option-desc">Le choix prudent.</span>
                    </span>
                  </button>
                  {#each voeuRows.filter(v => v.unlocked) as v (v.id)}
                    <button
                      class="biome-option"
                      class:picked={v.picked}
                      on:click={() => pendingVoeu = v.id}
                    >
                      <span class="biome-option-icon">{v.sprite}</span>
                      <span class="biome-option-body">
                        <span class="biome-option-name">
                          {v.name}
                          {#if v.current}<span class="biome-option-tag">actuel</span>{/if}
                        </span>
                        <span class="biome-option-rule">✋ {v.renoncement}</span>
                        <span class="biome-option-desc">✨ {v.contrepartie}</span>
                      </span>
                      <span class="biome-option-gain">🏆 ×{formatExact(VOEU_GLOIRE_MULT)}</span>
                    </button>
                  {/each}
                </div>
              </details>
            {/if}
          </div>
        {/if}
      {:else}
        <div class="crusade-locked">
          <div class="crusade-locked-icon">🔒</div>
          <p>
            Bats le boss de la <strong>zone {seuil} ({zoneSeuil})</strong> pour pouvoir partir en Croisade.
          </p>
          <p>Partir en Croisade te ramène au début de la route, contre de la Gloire à dépenser dans l'Arbre.</p>
          <div class="crusade-progress">
            Zones vaincues : <strong>{zonesCleared} / {seuil}</strong>
          </div>
          {#if restants}
            <p class="boss-restants">Bats encore {restants} boss pour que les zones sautées comptent.</p>
          {/if}
        </div>
        <SermentPicker {sceaux} {treeNodes} jurable={false} />
      {/if}
    </div>

    <div class="modal-actions croisade-pied">
      {#if canPrestige}
        <button class="modal-btn ghost" on:click={() => onClose()}>Pas encore</button>
        <button class="modal-btn primary" on:click={onPrestige}>{pendingSerment ? 'Jurer et partir en Croisade' : 'Partir en Croisade'}</button>
      {:else}
        <button class="modal-btn ghost" on:click={() => onClose()}>Fermer</button>
      {/if}
    </div>
  </div>
</div>

<style>
  .modal.croisade { display: flex; flex-direction: column; overflow: hidden; }
  .modal-title { flex: none; }
  .croisade-corps { flex: 0 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
  .croisade-pied { flex: none; margin-top: 12px; flex-wrap: nowrap; }
  .croisade-pied .modal-btn { padding: 8px 12px; }
  .croisade-pied .modal-btn.ghost { flex: 0 0 auto; }
  .croisade-pied .modal-btn.primary { flex: 1 1 auto; }
  .croisade-section { margin-top: 10px; text-align: left; border: 1px solid var(--leather); border-radius: 4px; }
  .croisade-section summary {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 2px 10px;
    min-height: 44px;
    padding: 6px 10px;
    cursor: pointer;
    background: rgba(0, 0, 0, 0.3);
    list-style: none;
  }
  .croisade-section summary::-webkit-details-marker { display: none; }
  .croisade-section summary::after { content: '▾'; color: var(--gold); }
  .croisade-section[open] summary::after { content: '▴'; }
  .section-nom { font-family: 'Cinzel', serif; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--parchment-dim); }
  .section-choix { flex: 1; text-align: right; font-family: 'Cinzel', serif; font-size: 0.85rem; color: var(--gold); }
  .section-corps { display: flex; flex-direction: column; gap: 6px; padding: 8px; }
  .section-serments :global(.serments) { margin-top: 0; padding: 8px; }
  .biome-picker { margin-top: 0; gap: 0; }
  .boss-restants { color: var(--gold); }
  .crusade-serment { margin-top: 6px; color: var(--gold); }
  .crusade-seul { margin-top: 12px; padding: 10px; font-size: 0.9rem; color: var(--parchment); background: rgba(0, 0, 0, 0.25); border-radius: 4px; }
  .achats { margin-bottom: 14px; }
  .achats-titre {
    margin-bottom: 8px;
    font-family: 'Cinzel', serif;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--gold);
  }
  .achats-liste { display: flex; flex-direction: column; gap: 6px; list-style: none; text-align: left; }
  .achat { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .achat-sprite {
    position: relative;
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    font-size: 1.1rem;
    border: 2px solid var(--achat-color);
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.3);
  }
  .achat-echo { position: absolute; right: -6px; bottom: -4px; font-size: 0.9rem; color: var(--gold); }
  .achat-texte { display: flex; flex-direction: column; min-width: 0; line-height: 1.2; }
  .achat-nom { font-size: 0.82rem; color: var(--parchment); }
  .achat-effet { font-size: 0.8rem; color: var(--parchment-dim); }
  .achats-reste summary { min-height: 32px; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 0.85rem; color: var(--gold); }
  .achats-reste .achats-liste { margin-top: 4px; }
</style>
