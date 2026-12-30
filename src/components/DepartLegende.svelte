<script>
  import { fade } from 'svelte/transition'
  import { fermable } from '../lib/modal.js'
  import ChoixDepart from './ChoixDepart.svelte'

  export let choix = {}
  export let onZone = () => {}
  export let onLegende = () => {}
  export let onClose = () => {}
</script>

<div class="modal-backdrop" transition:fade={{ duration: 200 }} use:fermable={onClose}>
  <div class="modal depart-legende">
    <div class="modal-title display">✨ D'où repartir ? ✨</div>
    <ChoixDepart {...choix} {onZone} />
    <div class="modal-actions">
      <button class="modal-btn ghost" on:click={() => onClose()}>Annuler</button>
      <button class="modal-btn primary" on:click={onLegende}>Entrer dans la Légende</button>
    </div>
  </div>
</div>
