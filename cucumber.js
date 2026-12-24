const commun = {
  language: 'fr',
  import: ['features/_commun/*.js', 'features/*/*.steps.js'],
  format: ['pretty'],
}

export default { ...commun, tags: 'not @navigateur and not @ecart' }

export const navigateur = { ...commun, tags: '@navigateur and not @ecart' }

export const ecarts = { ...commun, tags: '@ecart and not @navigateur' }
