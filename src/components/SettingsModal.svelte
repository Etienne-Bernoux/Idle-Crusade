<!--
  Écran de Réglages : pour l'instant l'export / import de save.

  Premier composant extrait d'App.svelte (US 35). Le CLAUDE.md prévoit que le
  CSS passe en `<style>` scopé « uniquement à l'éclatement » : c'est ici. Seuls
  les styles PROPRES à ce panneau descendent ; `.modal`, `.modal-btn` et
  compagnie restent dans app.css, ils servent partout.
-->
<script>
  import { fade } from 'svelte/transition'
  import { summaryText } from '../lib/save.js'
  import { fermable } from '../lib/modal.js'

  export let exportCode = ''
  export let importText = ''
  export let importError = ''
  export let importPreview = null
  export let copied = false
  export let soundOn = true
  export let volume = 0.5
  export let onSound = () => {}
  // Callbacks plutôt qu'événements : le parent tient l'état, le composant ne
  // fait que l'afficher et signaler les intentions.
  export let onCopy = () => {}
  export let onCheck = () => {}
  export let onConfirm = () => {}
  export let onClose = () => {}
  export let parties = []
  export let onPartie = () => {}
  export let onEfface = () => {}

  let aEffacer = null

  function effacer() {
    const partie = aEffacer
    aEffacer = null
    onEfface(partie)
  }
</script>

<div class="modal-backdrop" transition:fade={{ duration: 200 }} use:fermable={onClose}>
  <div class="modal">
    <div class="modal-title display">⚙ Réglages</div>

    <div class="settings-block">
      <div class="settings-title">🔊 Son</div>
      <label class="settings-ligne">
        <input type="checkbox" bind:checked={soundOn} on:change={() => onSound(soundOn, volume)} />
        <span>Effets sonores</span>
      </label>
      <label class="settings-ligne" class:muet={!soundOn}>
        <span class="settings-vol-label">Volume</span>
        <input type="range" min="0" max="1" step="0.05" bind:value={volume}
          disabled={!soundOn} on:input={() => onSound(soundOn, volume)} />
        <span class="settings-vol-val">{Math.round(volume * 100)}&#8239;%</span>
      </label>
    </div>

    <div class="settings-block">
      <div class="settings-title">💾 Parties</div>
      <p class="settings-hint">Trois parties séparées sur cet appareil. Chacune garde sa progression.</p>
      <div class="parties">
        {#each parties as p (p.slot)}
          <div class="partie-ligne">
            <button class="partie" class:active={p.active} disabled={p.active} on:click={() => onPartie(p.slot)}>
              <span class="partie-nom">Partie {p.slot}{p.active ? ' · en cours' : ''}</span>
              <span class="partie-resume">{summaryText(p.resume)}</span>
            </button>
            {#if p.resume}
              <button class="partie-effacer" aria-label="Effacer la partie {p.slot}" on:click={() => aEffacer = p}>Effacer</button>
            {/if}
          </div>
          {#if aEffacer?.slot === p.slot}
            <div class="partie-confirmation" role="alertdialog" aria-label="Effacer la partie {p.slot} ?">
              <p>Effacer la partie {p.slot} ? {summaryText(p.resume)} : cette progression sera perdue
                {p.active ? 'et le jeu repartira de zéro.' : 'pour de bon.'}</p>
              <button class="modal-btn primary" on:click={effacer}>Effacer la partie {p.slot}</button>
              <button class="modal-btn ghost" on:click={() => aEffacer = null}>Garder</button>
            </div>
          {/if}
        {/each}
      </div>
    </div>

    <div class="settings-block">
      <div class="settings-title">📤 Sauvegarder cette partie</div>
      <p class="settings-hint">
        Copie ce code et garde-le. Il contient toute ta progression — c'est le seul
        moyen de la retrouver si ton navigateur efface ses données.
      </p>
      <textarea class="settings-code" readonly rows="3" value={exportCode}
        on:focus={(e) => e.target.select()}></textarea>
      <button class="modal-btn primary" on:click={onCopy}>
        {copied ? '✅ Copié' : 'Copier le code'}
      </button>
    </div>

    <div class="settings-block">
      <div class="settings-title">📥 Charger une partie</div>
      <p class="settings-hint">
        Colle un code ici. <strong>Ta partie actuelle sera remplacée.</strong>
      </p>
      <textarea class="settings-code" rows="3" placeholder="IDLECRUSADE1:…"
        bind:value={importText} on:input={onCheck}></textarea>
      {#if importError}
        <div class="settings-error">⚠️ {importError}</div>
      {/if}
      {#if importPreview}
        <div class="settings-preview">
          Zone {importPreview.zone} · record zone {importPreview.record} ·
          {importPreview.croisades} Croisade{importPreview.croisades > 1 ? 's' : ''} ·
          {importPreview.legendes} Légende{importPreview.legendes > 1 ? 's' : ''} ·
          {importPreview.succes} succès
        </div>
        <button class="modal-btn primary" on:click={onConfirm}>
          Remplacer ma partie par celle-ci
        </button>
      {/if}
    </div>

    <div class="modal-actions">
      <button class="modal-btn ghost" on:click={onClose}>Fermer</button>
    </div>
  </div>
</div>

<style>
  .settings-block {
    margin-bottom: 18px;
    padding: 12px;
    text-align: left;
    border: 1px solid var(--leather);
    border-radius: 4px;
    background: rgba(0, 0, 0, 0.2);
  }
  .settings-title {
    margin-bottom: 6px;
    font-family: 'Cinzel', serif;
    color: var(--gold);
  }
  .parties { display: flex; flex-direction: column; gap: 8px; }
  .partie-ligne { display: flex; gap: 8px; }
  .partie-effacer {
    min-width: 72px;
    min-height: 44px;
    border: 1px solid var(--leather);
    border-radius: 6px;
    background: transparent;
    color: #ff9d9d;
    font: inherit;
    font-size: 0.8rem;
    cursor: pointer;
  }
  .partie-confirmation {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px;
    font-size: 0.85rem;
    border: 1px solid #ff9d9d;
    border-radius: 6px;
    background: rgba(196, 30, 58, 0.15);
  }
  .partie {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-height: 56px;
    padding: 8px 10px;
    text-align: left;
    border: 1px solid rgba(212, 175, 55, 0.35);
    border-radius: 6px;
    background: rgba(0, 0, 0, 0.3);
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .partie.active { border-color: #d4af37; background: rgba(212, 175, 55, 0.15); cursor: default; }
  .partie-nom { font-weight: 700; font-size: 0.85rem; }
  .partie-resume { font-size: 0.78rem; line-height: 1.3; opacity: 0.8; }
  .settings-hint { margin-bottom: 8px; font-size: 0.8rem; opacity: 0.8; }
  .settings-ligne {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;   /* cible tactile */
    cursor: pointer;
  }
  .settings-ligne.muet { opacity: 0.45; }
  .settings-ligne input[type='range'] { flex: 1; min-width: 0; height: 44px; margin: 0; }
  .settings-vol-label { min-width: 4.5rem; }
  .settings-vol-val { min-width: 3rem; text-align: right; font-variant-numeric: tabular-nums; }
  .settings-code {
    width: 100%;
    margin-bottom: 8px;
    padding: 8px;
    font-family: ui-monospace, monospace;
    font-size: 0.75rem;
    color: var(--parchment);
    background: rgba(0, 0, 0, 0.45);
    border: 1px solid var(--leather);
    border-radius: 3px;
    resize: vertical;
    word-break: break-all;
  }
  .settings-error {
    margin-bottom: 8px;
    padding: 6px 8px;
    font-size: 0.8rem;
    color: #ff9d9d;
    background: rgba(196, 30, 58, 0.15);
    border-radius: 3px;
  }
  .settings-preview {
    margin-bottom: 8px;
    padding: 6px 8px;
    font-size: 0.8rem;
    color: var(--gold);
    background: rgba(212, 175, 55, 0.1);
    border-radius: 3px;
  }
</style>
