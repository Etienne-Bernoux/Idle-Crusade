<script>
  import { summaryText } from './lib/save.js'
  import { rescueSlots, setSingleBuy } from './lib/rescue.js'

  let slots = rescueSlots()
  let message = { slot: 0, text: '' }

  const champs = {}

  async function copier({ slot, text }) {
    try {
      await navigator.clipboard.writeText(text)
      message = { slot, text: 'Copié. Colle-le dans un message ou une note pour le garder.' }
    } catch (_) {
      champs[slot].select()
      message = { slot, text: 'Copie refusée par le navigateur : le texte est sélectionné, copie-le à la main.' }
    }
  }

  function acheterParUn(slot) {
    const fait = setSingleBuy(slot)
    slots = rescueSlots()
    message = { slot, text: fait ? 'C\'est fait : cette partie achète maintenant une troupe à la fois.' : 'Le navigateur a refusé la modification.' }
  }
</script>

<div class="modal-backdrop">
  <main class="modal secours">
    <h1 class="modal-title display">Page de secours</h1>
    <p class="aide">Le jeu n'est pas lancé ici. Copie d'abord le code de ta partie, puis passe l'achat à ×1 si le jeu se fige à l'ouverture.</p>

    {#each slots as s (s.slot)}
      <section class="partie" data-partie={s.slot}>
        <h2>Partie {s.slot}</h2>
        {#if s.state === 'empty'}
          <p class="aide">Aucune sauvegarde</p>
        {:else}
          <p class="aide">{s.state === 'ok' ? summaryText(s.resume) : 'Sauvegarde illisible : voici son contenu brut.'}</p>
          <textarea readonly rows="3" aria-label="Sauvegarde de la partie {s.slot}" value={s.text} bind:this={champs[s.slot]}></textarea>
          <button class="modal-btn primary" on:click={() => copier(s)}>{s.state === 'ok' ? 'Copier le code' : 'Copier le contenu'}</button>
          {#if s.state === 'ok'}
            <button class="modal-btn" disabled={!s.canSlow} on:click={() => acheterParUn(s.slot)}>{s.canSlow ? 'Passer l\'achat à ×1' : 'Achat déjà à ×1'}</button>
          {/if}
        {/if}
        {#if message.slot === s.slot}<p class="retour" role="status">{message.text}</p>{/if}
      </section>
    {/each}

    <a class="modal-btn retour-jeu" href="./">Retourner au jeu</a>
  </main>
</div>

<style>
  .partie {
    margin-bottom: 14px;
    padding: 12px;
    border: 1px solid var(--leather);
    border-radius: 3px;
  }
  h2 { margin: 0 0 4px; font-size: 1rem; color: var(--gold); }
  .aide { margin: 0 0 10px; color: var(--parchment-dim); }
  .retour { margin: 10px 0 0; }
  textarea {
    width: 100%;
    margin-bottom: 8px;
    padding: 8px;
    font-family: monospace;
    font-size: 16px;
    color: var(--parchment);
    background: var(--bg-deep);
    border: 1px solid var(--leather);
  }
  .partie .modal-btn { width: 100%; margin-top: 6px; }
  .retour-jeu { display: inline-flex; align-items: center; text-decoration: none; }
</style>
