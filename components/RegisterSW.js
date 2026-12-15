'use client'

import { useEffect } from 'react'

// Registers the service worker (public/sw.js) that makes the app work offline.
// Only in production: in development it would cache files you're editing.
export default function RegisterSW() {
  useEffect(() => {
    if (!('serviceWorker' in navigator) || process.env.NODE_ENV !== 'production') return

    navigator.serviceWorker
      .register('/sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then((registration) => {
        // Hand over the files this page already loaded, so they get cached.
        const urls = performance
          .getEntriesByType('resource')
          .map((entry) => entry.name)
          .filter((url) => url.startsWith(location.origin))
        registration.active?.postMessage({ type: 'CACHE_URLS', urls })
      })
      .catch(() => {
        // No offline support this time; the app still works online.
      })
  }, [])

  return null
}
