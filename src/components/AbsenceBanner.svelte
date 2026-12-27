<script>
  import { fade } from 'svelte/transition'
  import { phraseAbsence } from '../lib/absence.js'

  export let titre = 'Pendant ton absence'
  export let texte = ''
  export let bilan = null
  export let fermer = "Fermer le résumé d'absence"
  export let onClose = () => {}
</script>

<div class="absence" role="status" transition:fade={{ duration: 200 }}>
  <span class="absence-text"><strong>{titre} :</strong> {bilan ? phraseAbsence(bilan) : texte}</span>
  <button class="absence-close" aria-label={fermer} on:click={onClose}>✕</button>
</div>

<style>
  .absence {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    flex: 1 0 100%;
    margin: 0.2rem 0 0.4rem;
    padding: 0.3rem 0.3rem 0.3rem 0.8rem;
    border: 1px solid var(--gold, #d4af37);
    border-radius: 0.5rem;
    background: rgba(212, 175, 55, 0.12);
    font-size: 0.9rem;
  }
  .absence-text { flex: 1; min-width: 0; }
  .absence-close {
    flex: none;
    min-width: 44px;
    min-height: 44px;
    border: 0;
    background: none;
    color: inherit;
    font-size: 1.1rem;
    cursor: pointer;
  }
</style>
