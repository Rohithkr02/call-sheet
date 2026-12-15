// Service worker: lets Shot Ready open and work with no signal, which is
// normal on a beach or hill location. Plain JS, no libraries.

// Change the version to throw away old caches after a big change.
const CACHE = 'shot-ready-v1'
const APP_SHELL = ['/', '/sheet', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon.svg']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  )
})

// The page tells us which files it loaded before this worker was running,
// so they're cached too and the very next visit works offline.
self.addEventListener('message', (event) => {
  if (event.data?.type === 'CACHE_URLS') {
    event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(event.data.urls).catch(() => {})))
  }
})

function saveCopy(request, response) {
  if (response.ok) {
    const copy = response.clone()
    caches.open(CACHE).then((cache) => cache.put(request, copy))
  }
  return response
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  // Build files and icons have unique names per version, so the cached copy
  // is always right: serve it instantly (cache first).
  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/')) {
    event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((res) => saveCopy(request, res))))
    return
  }

  // Pages and data: try the network first so a new deploy shows straight
  // away; fall back to the cached copy when offline.
  event.respondWith(
    fetch(request)
      .then((res) => saveCopy(request, res))
      .catch(() =>
        caches
          .match(request, { ignoreSearch: request.mode === 'navigate' })
          .then((cached) => cached || (request.mode === 'navigate' ? caches.match('/') : Response.error()))
      )
  )
})
