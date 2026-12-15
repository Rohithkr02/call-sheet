'use client'

import { useEffect, useState } from 'react'
import { buildShareUrl } from '@/lib/share'
import { formatDate } from '@/lib/format'
import Icon from './Icon'

// On phones: the native share sheet (WhatsApp, Telegram, SMS…).
// On desktop: copy the link and confirm with a toast.
export default function ShareButton({ sheet, className = 'btn btn-primary', children }) {
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2500)
    return () => clearTimeout(timer)
  }, [toast])

  async function handleShare() {
    const url = buildShareUrl(sheet, window.location.origin)
    const { title, date } = sheet.shootDay
    const text = `Call sheet: ${title || 'Shoot day'}${date ? `, ${formatDate(date)}` : ''}`

    // "Coarse pointer" means a touchscreen. Desktop browsers also have
    // navigator.share, but copying is what people expect there.
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    if (isTouch && navigator.share) {
      try {
        await navigator.share({ title: text, text, url })
        return
      } catch (err) {
        if (err.name === 'AbortError') return // the user closed the share sheet
        // Any other failure: fall through and copy instead.
      }
    }

    try {
      await navigator.clipboard.writeText(url)
      setToast('Link copied. Paste it into WhatsApp or anywhere.')
    } catch {
      // The clipboard API needs HTTPS; as a last resort let the user copy by hand.
      window.prompt('Copy this call sheet link:', url)
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={handleShare}>
        {children || (
          <>
            <Icon name="share" />
            Share call sheet
          </>
        )}
      </button>
      {/* role="status" makes screen readers announce the toast. */}
      <div role="status" aria-live="polite" className="no-print pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4">
        {toast && (
          <p className="fade-in rounded-full border border-gold/50 bg-panel-2 px-4 py-2.5 text-sm font-medium shadow-lg">{toast}</p>
        )}
      </div>
    </>
  )
}
