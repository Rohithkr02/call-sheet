'use client'

import { useEffect, useState } from 'react'
import Icon from './Icon'
import { buildTimeline, findNextIndex, formatTime, parseTime, sortByTime } from '@/lib/sort'
import { formatDate, initials, mapsUrl, todayISO } from '@/lib/format'

// One colour per kind of row, used in the timeline, the sections and the
// legend, so anyone can find "their" rows at a glance.
const KIND = {
  general: { label: 'Call', dot: 'bg-gold', text: 'text-gold', card: 'border-gold/40 bg-gold/10' },
  cast: { label: 'Cast', dot: 'bg-cast', text: 'text-cast', card: 'border-cast/30 bg-cast/5' },
  scene: { label: 'Scene', dot: 'bg-scene', text: 'text-scene', card: 'border-scene/30 bg-scene/5' },
}

function SectionTitle({ title, malayalam, color, icon }) {
  return (
    <div className="mb-3 flex items-center gap-2.5">
      <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${color}`}>
        <Icon name={icon} className="h-4.5 w-4.5" />
      </span>
      <h2 className="font-display text-2xl leading-none tracking-wide">{title}</h2>
      <span lang="ml" className="font-ml text-sm text-muted">
        {malayalam}
      </span>
    </div>
  )
}

export default function CallSheetView({ sheet }) {
  const { shootDay, scenes, cast } = sheet

  // The clock starts after mounting (the server doesn't know the viewer's
  // time) and ticks every 30s so "Up next" moves along during the day.
  const [now, setNow] = useState(null)
  useEffect(() => {
    setNow(new Date())
    const timer = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(timer)
  }, [])

  const timeline = buildTimeline(sheet)
  // Only highlight on the shoot day itself; "up next" means nothing otherwise.
  const isShootDay = now != null && shootDay.date === todayISO(now)
  const nextIndex = isShootDay ? findNextIndex(timeline, now.getHours() * 60 + now.getMinutes()) : -1

  const sortedScenes = sortByTime(scenes, 'time')
  const sortedCast = sortByTime(cast, 'callTime')
  const firstShot = sortedScenes.find((s) => parseTime(s.time) != null)
  const firstCast = sortedCast.find((c) => parseTime(c.callTime) != null)

  return (
    <article className="mx-auto max-w-xl space-y-6 px-4 py-5 print:max-w-none print:space-y-3 print:p-0">
      {/* Hero: what, when, where */}
      <header className="print-avoid-break rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/20 via-panel to-panel p-5 print:rounded-xl print:p-3">
        <div className="slate-bar -mx-5 -mt-5 mb-4 rounded-t-3xl print:-mx-3 print:-mt-3 print:mb-2 print:rounded-t-xl" aria-hidden="true" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">
          Call sheet ·{' '}
          <span lang="ml" className="font-ml normal-case tracking-normal">
            ഇന്നത്തെ ഷൂട്ട്
          </span>
        </p>
        <h1 className="mt-1.5 font-display text-5xl leading-[0.95] tracking-wide print:text-4xl">
          {shootDay.title || 'Untitled production'}
        </h1>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="inline-flex min-h-10 items-center gap-2 rounded-full bg-panel-2 px-3.5 text-sm font-medium print:min-h-0 print:py-1">
            <Icon name="calendar" className="h-4 w-4 text-gold" />
            {formatDate(shootDay.date) || 'Date not set'}
          </span>
          {shootDay.location && (
            <a
              href={mapsUrl(shootDay.location)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-panel-2 px-3.5 text-sm font-medium hover:text-gold print:min-h-0 print:py-1"
            >
              <Icon name="pin" className="h-4 w-4 text-scene" />
              {shootDay.location}
              <span className="sr-only">(opens Google Maps)</span>
            </a>
          )}
        </div>
      </header>

      {/* At-a-glance tiles: the three things everyone looks for first */}
      <section aria-label="At a glance" className="print-avoid-break grid grid-cols-2 gap-3 print:grid-cols-3 print:gap-2">
        <div className="col-span-2 rounded-2xl border border-gold/40 bg-gold/10 p-4 print:col-span-1 print:p-2.5">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
            <Icon name="clock" className="h-3.5 w-3.5" /> General call
          </p>
          <p className="font-display text-7xl leading-none text-gold print:text-4xl">{shootDay.generalCall || '--:--'}</p>
        </div>
        <div className="rounded-2xl border border-scene/30 bg-scene/10 p-4 print:p-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-scene">First shot</p>
          <p className="font-display text-4xl leading-none text-scene print:text-3xl">{firstShot ? firstShot.time : '—'}</p>
          <p className="mt-1 text-xs text-muted">
            {scenes.length} scene{scenes.length === 1 ? '' : 's'} today
          </p>
        </div>
        <div className="rounded-2xl border border-cast/30 bg-cast/10 p-4 print:p-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cast">First cast call</p>
          <p className="font-display text-4xl leading-none text-cast print:text-3xl">{firstCast ? firstCast.callTime : '—'}</p>
          <p className="mt-1 text-xs text-muted">{cast.length} cast called</p>
        </div>
      </section>

      {shootDay.notes && (
        <section aria-label="Notes" className="print-avoid-break rounded-2xl border border-note/30 bg-note/10 p-4 print:p-2.5">
          <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-note">
            <Icon name="note" className="h-3.5 w-3.5" /> Notes for the unit
          </p>
          <p className="whitespace-pre-line text-sm leading-relaxed">{shootDay.notes}</p>
        </section>
      )}

      {/* Timeline. Hidden in print: it repeats the two lists below, and
          leaving it out keeps the printout on one A4 page. */}
      <section aria-label="Today's timeline" className="print:hidden">
        <SectionTitle title="Today's timeline" malayalam="സമയക്രമം" color="bg-gold/15 text-gold" icon="clock" />
        <div className="mb-4 flex gap-4 text-xs font-medium text-muted" aria-hidden="true">
          {Object.values(KIND).map((k) => (
            <span key={k.label} className="flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-full ${k.dot}`} /> {k.label}
            </span>
          ))}
        </div>
        {timeline.length === 0 ? (
          <p className="text-muted">The timeline fills in once there&apos;s a general call, scenes or cast.</p>
        ) : (
          <ol className="ml-2 space-y-3 border-l-2 border-line pl-5">
            {timeline.map((item, i) => {
              const k = KIND[item.kind]
              const isNext = i === nextIndex
              const isPast = isShootDay && (nextIndex === -1 || i < nextIndex)
              return (
                <li key={item.key} aria-current={isNext ? 'time' : undefined} className={`relative ${isPast ? 'opacity-45' : ''}`}>
                  <span
                    className={`absolute top-4 -left-[28px] h-3.5 w-3.5 rounded-full ring-4 ring-ink ${k.dot} ${isNext ? 'pulse-ring' : ''}`}
                    aria-hidden="true"
                  />
                  <div className={`rounded-2xl border p-3.5 transition-colors ${k.card} ${isNext ? 'ring-2 ring-gold' : ''}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-display text-2xl leading-none ${k.text}`}>{formatTime(item.minutes)}</span>
                      {isNext ? (
                        <span className="rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink">Up next</span>
                      ) : (
                        <span className={`text-[11px] font-semibold uppercase tracking-wider ${k.text}`}>{k.label}</span>
                      )}
                    </div>
                    <p className="mt-1 font-semibold">{item.title}</p>
                    {item.detail && <p className="text-sm text-muted">{item.detail}</p>}
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </section>

      <section aria-label="Scenes" className="print-avoid-break">
        <SectionTitle title="Scenes" malayalam="രംഗങ്ങൾ" color="bg-scene/15 text-scene" icon="film" />
        {scenes.length === 0 ? (
          <p className="text-muted">No scenes scheduled yet.</p>
        ) : (
          <ul className="space-y-2 print:space-y-1">
            {sortedScenes.map((scene) => (
              <li key={scene.id} className="flex items-center gap-3 rounded-2xl border border-scene/25 bg-panel p-3 print:rounded-lg print:p-1.5">
                {/* Styled like the number on a clapperboard slate. */}
                <span className="flex min-w-14 flex-col items-center rounded-lg border-2 border-scene bg-scene/10 px-2 py-1 print:min-w-11 print:py-0">
                  <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-scene">Scene</span>
                  <span className="font-display text-3xl leading-none print:text-xl">{scene.number}</span>
                </span>
                <p className="min-w-0 flex-1 font-medium">{scene.description}</p>
                <span className="shrink-0 rounded-full bg-scene/15 px-3 py-1.5 text-sm font-bold text-scene print:py-0.5">{scene.time}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Cast" className="print-avoid-break">
        <SectionTitle title="Cast" malayalam="അഭിനേതാക്കൾ" color="bg-cast/15 text-cast" icon="users" />
        {cast.length === 0 ? (
          <p className="text-muted">No cast called yet.</p>
        ) : (
          <ul className="space-y-2 print:space-y-1">
            {sortedCast.map((person) => (
              <li key={person.id} className="flex items-center gap-3 rounded-2xl border border-cast/25 bg-panel p-3 print:rounded-lg print:p-1.5">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cast/15 text-sm font-bold text-cast print:h-8 print:w-8"
                  aria-hidden="true"
                >
                  {initials(person.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{person.name}</p>
                  <p className="text-sm text-muted">as {person.character}</p>
                </div>
                <span className="shrink-0 rounded-full bg-cast/15 px-3 py-1.5 text-sm font-bold text-cast print:py-0.5">{person.callTime}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="pt-2 text-center text-xs text-muted print:hidden">Made with Shot Ready</p>
    </article>
  )
}
