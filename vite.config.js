import { svelte } from '@sveltejs/vite-plugin-svelte'

export default {
  plugins: [svelte()],
  base: './',
  build: {
    assetsInlineLimit: (file) => (file.endsWith('.m4a') ? false : undefined),
  },
}
