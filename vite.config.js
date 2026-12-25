import { svelte } from '@sveltejs/vite-plugin-svelte'

const precacheList = {
  name: 'precache-list',
  generateBundle(_, bundle) {
    const files = Object.keys(bundle).filter(file => file.startsWith('assets/')).map(file => `./${file}`)
    this.emitFile({ type: 'asset', fileName: 'precache.json', source: JSON.stringify(files) })
  },
}

export default {
  plugins: [svelte(), precacheList],
  base: './',
  build: {
    assetsInlineLimit: (file) => (file.endsWith('.m4a') ? false : undefined),
  },
}
