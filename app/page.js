'use client'

import { useEffect, useState } from 'react'
import ShootDayForm from '@/components/ShootDayForm'
import SceneList from '@/components/SceneList'
import CastList from '@/components/CastList'
import SectionHeading from '@/components/SectionHeading'
import ShareButton from '@/components/ShareButton'
import AppBar, { LogoMark } from '@/components/AppBar'
import BottomNav, { NavLink, tabClass } from '@/components/BottomNav'
import Icon from '@/components/Icon'
import InstallBanner from '@/components/InstallBanner'
import { Loader, useIntro } from '@/components/Doodles'
import { emptySheet, loadSheet, saveSheet, clearSheet } from '@/lib/storage'
import { sampleDay } from '@/lib/sampleDay'
import { formatDate } from '@/lib/format'

export default function EditorPage() {
  const [sheet, setSheet] = useState(emptySheet)
  // The server can't see localStorage, so we render empty, then load the
  // saved sheet after mounting. This avoids a hydration mismatch.
  const [loaded, setLoaded] = useState(false)
  const introDone = useIntro()
  // The editor is split into three tabs, like screens in an app.
  const [tab, setTab] = useState('day')

  useEffect(() => {
    setSheet(loadSheet())
    setLoaded(true)
  }, [])

  // Auto-save on every change. The `loaded` check stops the empty first
  // render from overwriting the saved sheet before it has been read.
  useEffect(() => {
    if (loaded) saveSheet(sheet)
  }, [sheet, loaded])

  const isEmpty = !sheet.shootDay.location && !sheet.shootDay.date && sheet.scenes.length === 0 && sheet.cast.length === 0

  function loadSample() {
    if (!isEmpty && !window.confirm('Replace your current call sheet with the sample day?')) return
    setSheet(sampleDay())
  }

  function clearAll() {
    if (!window.confirm('Clear the whole call sheet? This cannot be undone.')) return
    clearSheet()
    setSheet(emptySheet())
    setTab('day')
  }

  if (!loaded || !introDone) return <Loader label="Rolling" />

  const tabs = [
    { id: 'day', label: 'Day', count: null },
    { id: 'scenes', label: 'Scenes', count: sheet.scenes.length },
    { id: 'cast', label: 'Cast', count: sheet.cast.length },
  ]

  return (
    <div className="pb-28">
      <AppBar
        title="Shot Ready"
        subtitle="Call sheet builder"
        left={<LogoMark />}
        right={
          <div className="flex gap-1.5">
            <button type="button" className="btn btn-ghost min-h-10 px-3 text-sm" onClick={loadSample}>
              <Icon name="sparkle" className="h-4 w-4 text-gold" />
              Sample
            </button>
            <button
              type="button"
              className="btn btn-danger min-h-10 px-2.5"
              onClick={clearAll}
              disabled={isEmpty}
              aria-label="Clear all"
              title="Clear all"
            >
              <Icon name="trash" />
            </button>
          </div>
        }
        bottom={
          // Segmented control: the app's three editing screens.
          <div role="tablist" aria-label="Edit" className="grid grid-cols-3 gap-1 rounded-xl bg-panel-2 p-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                id={`tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls="tab-panel"
                onClick={() => setTab(t.id)}
                className={`flex min-h-10 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition-colors ${
                  tab === t.id ? 'bg-gold text-ink' : 'text-muted hover:text-paper'
                }`}
              >
                {t.label}
                {t.count != null && (
                  <span className={`rounded-full px-1.5 text-xs ${tab === t.id ? 'bg-ink/15' : 'bg-line'}`}>{t.count}</span>
                )}
              </button>
            ))}
          </div>
        }
      />

      <main className="mx-auto max-w-xl space-y-6 px-4 pt-5">
        <InstallBanner />
        <DaySummary sheet={sheet} onOpenTab={setTab} />

        <section id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} key={tab} className="fade-in">
          {tab === 'day' && (
            <>
              <SectionHeading title="Today's Shoot" malayalam="ഇന്നത്തെ ഷൂട്ട്" />
              <ShootDayForm shootDay={sheet.shootDay} onChange={(shootDay) => setSheet({ ...sheet, shootDay })} />
            </>
          )}
          {tab === 'scenes' && (
            <>
              <SectionHeading title="Scenes" malayalam="രംഗങ്ങൾ" />
              <SceneList scenes={sheet.scenes} onChange={(scenes) => setSheet({ ...sheet, scenes })} />
            </>
          )}
          {tab === 'cast' && (
            <>
              <SectionHeading title="Cast" malayalam="അഭിനേതാക്കൾ" />
              <CastList cast={sheet.cast} onChange={(cast) => setSheet({ ...sheet, cast })} />
            </>
          )}
        </section>

        <p className="text-center text-xs text-muted">Saved automatically on this device.</p>
      </main>

      <BottomNav>
        <NavLink href="/" icon="edit" label="Edit" active />
        <NavLink href="/sheet" icon="sheet" label="Call sheet" />
        <ShareButton sheet={sheet} className={tabClass(false)}>
          <span className="flex h-7 w-12 items-center justify-center rounded-full bg-gold text-ink">
            <Icon name="share" className="h-4.5 w-4.5" />
          </span>
          Share
        </ShareButton>
      </BottomNav>
    </div>
  )
}

// A colour-coded summary of the day at the top of the editor. Each chip
// jumps to the tab where you edit it.
function DaySummary({ sheet, onOpenTab }) {
  const { shootDay, scenes, cast } = sheet
  const chip = 'flex flex-col items-start rounded-2xl border p-3 text-left transition-colors'
  return (
    <div className="rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/15 via-panel to-panel p-4">
      <p className="truncate font-display text-3xl leading-none tracking-wide">{shootDay.title || 'New shoot day'}</p>
      <p className="mt-1 truncate text-sm text-muted">
        {[formatDate(shootDay.date), shootDay.location].filter(Boolean).join(' · ') || 'Add the date and location to get started'}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <button type="button" onClick={() => onOpenTab('day')} className={`${chip} border-gold/30 bg-gold/10 hover:border-gold`}>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-gold">Call</span>
          <span className="font-display text-2xl leading-tight text-gold">{shootDay.generalCall || '--:--'}</span>
        </button>
        <button type="button" onClick={() => onOpenTab('scenes')} className={`${chip} border-scene/30 bg-scene/10 hover:border-scene`}>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-scene">Scenes</span>
          <span className="font-display text-2xl leading-tight text-scene">{scenes.length}</span>
        </button>
        <button type="button" onClick={() => onOpenTab('cast')} className={`${chip} border-cast/30 bg-cast/10 hover:border-cast`}>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-cast">Cast</span>
          <span className="font-display text-2xl leading-tight text-cast">{cast.length}</span>
        </button>
      </div>
    </div>
  )
}
