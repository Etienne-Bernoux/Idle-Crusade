<script>
  import { scale } from 'svelte/transition'
  import { formatNumber } from '../lib/format.js'

  export let quests = []
  export let onOpen = () => {}
</script>

{#if quests.length}
  <div class="quests">
    {#each quests as q (q.id)}
      <button class="quest" title={q.desc} aria-label={q.desc} on:click={onOpen}
        in:scale={{ duration: 500, start: 1.25 }}>
        <span class="quest-sprite">{q.sprite}</span>
        <span class="quest-body">
          <span class="quest-label">{q.label}</span>
          <span class="quest-goal">{formatNumber(q.target)}</span>
          <span class="quest-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"
            aria-valuenow={Math.floor(q.ratio * 100)}>
            <span class="quest-fill" style:width="{q.ratio * 100}%"></span>
          </span>
        </span>
      </button>
    {/each}
  </div>
{/if}

<style>
  .quests {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    gap: 6px;
    width: 100%;
    max-width: 480px;
    margin-top: 8px;
  }
  .quest {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    min-height: 48px;
    padding: 4px 6px;
    border: 1px solid var(--leather);
    border-radius: 6px;
    background: rgba(20, 14, 8, 0.85);
    color: var(--parchment);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .quest-sprite { font-size: 1.5rem; line-height: 1; flex: none; }
  .quest-body { display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 0; }
  .quest-label { font-size: 0.75rem; line-height: 1.15; overflow-wrap: anywhere; }
  .quest-goal { display: none; }
  .quest-bar {
    display: block;
    height: 8px;
    border-radius: 4px;
    background: #0a0805;
    overflow: hidden;
  }
  .quest-fill {
    display: block;
    height: 100%;
    background: var(--gold);
    transition: width 0.3s;
  }
  @media (max-width: 600px) {
    .quests {
      grid-auto-flow: row;
      grid-auto-columns: auto;
      gap: 4px;
      width: 60px;
      align-self: flex-start;
      position: relative;
      z-index: 1;
      margin-top: 4px;
      margin-bottom: -4px;
      height: 0;
      align-content: start;
    }
    .quest {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
      align-content: center;
      justify-content: center;
      gap: 1px;
      min-height: 44px;
      padding: 3px;
    }
    .quest-sprite { font-size: 1rem; }
    .quest-body { display: contents; }
    .quest-label { display: none; }
    .quest-goal { display: block; font-size: 0.75rem; line-height: 1.2; white-space: nowrap; }
    .quest-bar { justify-self: stretch; height: 5px; }
  }
</style>
