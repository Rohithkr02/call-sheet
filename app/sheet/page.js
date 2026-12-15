'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import CallSheetView from '@/components/CallSheetView'
import ShareButton from '@/components/ShareButton'
import AppBar, { LogoMark } from '@/components/AppBar'
import BottomNav, { NavLink, NavButton, tabClass } from '@/components/BottomNav'
import Icon from '@/components/Icon'
import { ClapperDoodle, Loader, useIntro } from '@/components/Doodles'
import { loadSheet } from '@/lib/storage'
import { decodeSheet, readDataFromHash } from '@/lib/share'
import { formatDate } from '@/lib/format'

// Two ways to land here:
//  1. /sheet#data=...  : someone shared a link; the sheet is in the URL.
//  2. /sheet           : preview of the sheet saved on this device.
export default function SheetPage() {
  const [state, setState] = useState({ status: 'loading' })
  const introDone = useIntro()

  // window and localStorage only exist in the browser, so read them here.
  useEffect(() => {
    const encoded = readDataFromHash(window.location.hash)
    if (encoded) {
      const sheet = decodeSheet(encoded)
      setState(sheet ? { status: 'ready', sheet, shared: true } : { status: 'broken' })
    } else {
      setState({ status: 'ready', sheet: loadSheet(), shared: false })
    }
  }, [])

  if (state.status === 'loading' || !introDone) {
    return <Loader label="Rolling" />
  }

  if (state.status === 'broken') {
    return (
      <EmptyState
        title="This link looks incomplete"
        body="Part of the call sheet link may have been cut off. Ask for the link again, or open it straight from the original message."
      />
    )
  }

  const { sheet, shared } = state
  const hasContent = sheet.shootDay.date || sheet.shootDay.location || sheet.scenes.length || sheet.cast.length
  if (!hasContent) {
    return <EmptyState title="Nothing on the call sheet yet" body="Add the shoot day, scenes and cast in the editor first." />
  }

  return (
    <div className="pb-28 print:pb-0">
      <AppBar
        title={shared ? 'Call sheet' : 'Preview'}
        subtitle={formatDate(sheet.shootDay.date) || 'Shot Ready'}
        left={
          shared ? (
            <LogoMark />
          ) : (
            <Link href="/" aria-label="Back to editor" className="flex h-10 w-10 items-center justify-center rounded-xl border border-line hover:text-gold">
              <Icon name="back" />
            </Link>
          )
        }
        right={
          shared && (
            <Link href="/" className="btn btn-ghost min-h-10 px-3 text-sm">
              Make your own
            </Link>
          )
        }
      />

      <div className="fade-in">
        <CallSheetView sheet={sheet} />
      </div>

      <BottomNav>
        {!shared && <NavLink href="/" icon="edit" label="Edit" />}
        <NavButton onClick={() => window.print()} icon="print" label="Save PDF" />
        <ShareButton sheet={sheet} className={tabClass(true)}>
          <span className="flex h-7 w-12 items-center justify-center rounded-full bg-gold text-ink">
            <Icon name="share" className="h-4.5 w-4.5" />
          </span>
          Share
        </ShareButton>
      </BottomNav>
    </div>
  )
}

function EmptyState({ title, body }) {
  return (
    <div>
      <div className="slate-bar" aria-hidden="true" />
      <div className="fade-in mx-auto flex max-w-md flex-col items-center px-6 py-20 text-center">
        <ClapperDoodle className="w-32" />
        <h1 className="mt-6 font-display text-4xl tracking-wide">{title}</h1>
        <p className="mt-3 text-muted">{body}</p>
        <Link href="/" className="btn btn-primary mt-6">
          Open the editor
        </Link>
      </div>
    </div>
  )
}
