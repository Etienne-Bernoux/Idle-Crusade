const PREFIX = 'noeud_'

export const NODE_IMAGES = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/sprites/noeud_*.webp', { eager: true, import: 'default' }))
    .map(([path, url]) => [path.split('/').pop().replace('.webp', '').slice(PREFIX.length).replaceAll('_', '-'), url])
)
