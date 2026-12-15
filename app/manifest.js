// The web app manifest: what makes the site installable as an app
// (home-screen icon, full-screen window, splash colour). Next.js serves this
// at /manifest.webmanifest and links it from every page automatically.
export default function manifest() {
  return {
    name: 'Shot Ready: Call Sheets',
    short_name: 'Shot Ready',
    description: 'Build a film call sheet in minutes and share it to every phone on set.',
    start_url: '/',
    scope: '/',
    display: 'standalone', // opens in its own window, without browser bars
    background_color: '#0B0B0C',
    theme_color: '#0B0B0C',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      // Android crops icons into circles/squircles; this one has padding so
      // the clapperboard never gets cut off.
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
