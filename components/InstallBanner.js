'use client'

import { useEffect, useState } from 'react'
import Icon from './Icon'

// Chrome/Edge/Android fire `beforeinstallprompt` when the app can be
// installed. We keep that event and show our own button, instead of the
// browser's easy-to-miss address-bar icon. Safari doesn't support this, so
// on iPhone the banner simply never shows (Share → Add to Home Screen works).
export default function InstallBanner() {
  const [installEvent, setInstallEvent] = useState(null)

  useEffect(() => {
    function handlePrompt(event) {
      event.preventDefault()
      setInstallEvent(event)
    }
    const handleInstalled = () => setInstallEvent(null)
    window.addEventListener('beforeinstallprompt', handlePrompt)
    window.addEventListener('appinstalled', handleInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handlePrompt)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  if (!installEvent) return null

  async function install() {
    installEvent.prompt()
    await installEvent.userChoice
    setInstallEvent(null) // the event can only be used once
  }

  return (
    <div className="fade-in flex items-center gap-3 rounded-2xl border border-gold/40 bg-gold/10 p-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/icon-192.png" alt="" className="h-11 w-11 rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">Install Shot Ready</p>
        <p className="text-sm text-muted">Open it like an app, even offline on location.</p>
      </div>
      <button type="button" className="btn btn-primary min-h-10 px-3 text-sm" onClick={install}>
        <Icon name="sparkle" className="h-4 w-4" />
        Install
      </button>
    </div>
  )
}
