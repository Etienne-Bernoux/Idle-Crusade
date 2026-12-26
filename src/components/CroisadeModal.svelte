<!--
  La Croisade : le prestige de premier niveau. On y choisit aussi où repartir
  (biome) et sous quel Vœu — deux décisions qui n'engagent que le run suivant,
  d'où les `pendingXxx` liés au parent plutôt qu'un état local.
-->
<script>
  import { VOEU_GLOIRE_MULT } from '../lib/voeux.js'
  import { gloireMarche } from '../lib/route.js'
  import { fade } from 'svelte/transition'
  import { formatNumber, formatExact } from '../lib/format.js'
  import SermentPicker from './SermentPicker.svelte'
  import { SERMENTS, sceauxGagnes, sermentTenu } from '../lib/serments.js'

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
  export let avantGardeZone = 1
  export let avantGardeNom = ''
  export let seuil = 0
  export let zoneSeuil = ''
  export let achats = []
  export let featPct = 0

  const ACHATS_MAX = 6
  export let onPrestige = () => {}
  export let onClose = () => {}
</script>

<div class="modal-backdrop" transition:fade={{ duration: 200 }}>
  <div class="modal">
    <div class="modal-title display">⚔ Partir en Croisade ⚔</div>

    {#if canPrestige}
      <div class="crusade-gain">
        <span class="crusade-gain-value">+{formatNumber(pending)}</span>
        <span class="crusade-gain-label">🏆 Points de Gloire</span>
      </div>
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
          <div class="achats-titre">Maintenant à ta portée</div>
          <ul class="achats-liste">
            {#each achats.slice(0, ACHATS_MAX) as a (a.id)}
              <li class="achat" style:--achat-color={a.color}>
                <span class="achat-sprite">{a.sprite}{#if a.echo}<span class="achat-echo">∞</span>{/if}</span>
                <span class="achat-nom">{a.name}</span>
              </li>
            {/each}
          </ul>
          {#if achats.length > ACHATS_MAX}
            <div class="achats-reste">et {achats.length - ACHATS_MAX} autre{achats.length - ACHATS_MAX > 1 ? 's' : ''}</div>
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
      <SermentPicker {sceaux} {treeNodes} bind:choix={pendingSerment} />
      {#if pendingSerment}
        <div class="crusade-seul">Un Serment se jure seul : tu repars de la zone 1, dans les Terres de Croisade, sans Vœu.</div>
      {:else}
        <div class="biome-picker">
          <div class="biome-picker-title">Où repartir ?</div>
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
                  <span class="biome-option-desc">🔒 Bats le boss de la zone {b.unlockAtZone} pour l'ouvrir</span>
                {/if}
              </span>
              {#if b.unlocked && b.rewardMult > 1}
                <span class="biome-option-gain">🏆 ×{String(b.rewardMult).replace('.', ',')}</span>
              {/if}
            </button>
          {/each}
          {#if avantGardeZone > 1}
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
          {#if voeuRows.some(v => v.unlocked)}
            <div class="biome-picker-title" style="margin-top:12px">
              Pierre de Vœu — une règle changée contre un renoncement
            </div>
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
          {/if}

          {#if upcomingBiome}
            <div class="biome-picker-next">
              Prochain : {upcomingBiome.sprite} {upcomingBiome.name} — boss de la zone {upcomingBiome.unlockAtZone}
              (record : {deepestEver})
            </div>
          {/if}
        </div>
      {/if}

      <div class="modal-actions">
        <button class="modal-btn ghost" on:click={() => onClose()}>Pas encore</button>
        <button class="modal-btn primary" on:click={onPrestige}>{pendingSerment ? 'Jurer et partir en Croisade' : 'Partir en Croisade'}</button>
      </div>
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
      </div>
      <SermentPicker {sceaux} {treeNodes} jurable={false} />
      <div class="modal-actions">
        <button class="modal-btn ghost" on:click={() => onClose()}>Fermer</button>
      </div>
    {/if}
  </div>
</div>

<style>
  .crusade-serment { margin-top: 6px; color: var(--gold); }
  .crusade-seul { margin-top: 12px; padding: 10px; font-size: 0.9rem; color: var(--parchment); background: rgba(0, 0, 0, 0.25); border-radius: 4px; }
  .achats { margin-bottom: 18px; }
  .achats-titre {
    margin-bottom: 8px;
    font-family: 'Cinzel', serif;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--gold);
  }
  .achats-liste { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; list-style: none; }
  .achat { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 80px; min-width: 0; }
  .achat-sprite {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    font-size: 1.6rem;
    border: 2px solid var(--achat-color);
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.3);
  }
  .achat-echo { position: absolute; right: -6px; bottom: -4px; font-size: 1rem; color: var(--gold); }
  .achat-nom { font-size: 0.75rem; line-height: 1.2; color: var(--parchment); overflow-wrap: anywhere; }
  .achats-reste { margin-top: 6px; font-size: 0.8rem; color: var(--parchment-dim); }
</style>
