const CACHE = 'idle-crusade-v1'

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

async function fromNetwork(request) {
  const response = await fetch(request)
  if (response.ok) {
    const cache = await caches.open(CACHE)
    cache.put(request, response.clone())
  }
  return response
}

async function networkFirst(request) {
  try {
    return await fromNetwork(request)
  } catch (error) {
    const cached = await caches.match(request, { ignoreVary: true })
    if (cached) return cached
    throw error
  }
}

async function cacheFirst(request) {
  return (await caches.match(request, { ignoreVary: true })) ?? fromNetwork(request)
}

async function precache() {
  const response = await fetch('./precache.json', { cache: 'no-store' })
  if (!response.ok) return
  const wanted = new Set((await response.json()).map(file => new URL(file, self.location).href))
  const cache = await caches.open(CACHE)
  const keys = await cache.keys()
  const stale = keys.filter(key => new URL(key.url).pathname.includes('/assets/') && !wanted.has(key.url))
  await Promise.all(stale.map(key => cache.delete(key)))
  const have = new Set(keys.map(key => key.url))
  for (const url of wanted) {
    const hashed = new URL(url).pathname.includes('/assets/')
    if (!hashed || !have.has(url)) await cache.add(url).catch(() => {})
  }
}

self.addEventListener('message', event => {
  if (event.data === 'precache') event.waitUntil(precache().catch(() => {}))
})

self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  const hashed = url.pathname.includes('/assets/')
  event.respondWith(hashed ? cacheFirst(request) : networkFirst(request))
})
