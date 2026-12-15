import { useEffect, useState } from 'react'

// Little animated film doodles: a clapperboard loader and illustrations for
// empty states. Plain SVG + CSS animations (in globals.css), no libraries.

// Clapperboard whose stick claps, over a scrolling strip of film.
export function ClapperDoodle({ className = 'w-36' }) {
  return (
    <svg viewBox="0 0 120 116" className={className} aria-hidden="true">
      <defs>
        <pattern id="clap-stripes" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="14" height="14" fill="var(--color-ink)" />
          <rect width="7" height="14" fill="var(--color-paper)" />
        </pattern>
        <clipPath id="film-window">
          <rect x="0" y="96" width="120" height="18" rx="3" />
        </clipPath>
      </defs>

      {/* Slate body with chalk writing */}
      <rect x="10" y="38" width="100" height="50" rx="6" fill="var(--color-panel-2)" stroke="var(--color-paper)" strokeWidth="2.5" />
      <rect x="11.5" y="39.5" width="97" height="10" fill="url(#clap-stripes)" />
      <text x="20" y="66" fill="var(--color-gold)" fontFamily="var(--font-display)" fontSize="13" letterSpacing="1">
        SCENE 1
      </text>
      <text x="20" y="81" fill="var(--color-muted)" fontFamily="var(--font-display)" fontSize="10" letterSpacing="1">
        TAKE 1 · ROLL A
      </text>
      <circle cx="96" cy="72" r="6" fill="none" stroke="var(--color-scene)" strokeWidth="2" />

      {/* The stick: hinged at its left end (see .clap-stick) */}
      <g className="clap-stick">
        <rect x="10" y="25" width="100" height="11" rx="2.5" fill="url(#clap-stripes)" stroke="var(--color-paper)" strokeWidth="2.5" />
      </g>
      <circle cx="14" cy="36" r="3" fill="var(--color-gold)" />

      {/* Film strip */}
      <g clipPath="url(#film-window)">
        <rect x="0" y="96" width="120" height="18" fill="var(--color-panel-2)" />
        <g className="film-roll">
          {Array.from({ length: 13 }, (_, i) => (
            <g key={i}>
              <rect x={i * 12 + 3} y="98.5" width="6" height="3.5" rx="1" fill="var(--color-gold)" opacity="0.8" />
              <rect x={i * 12 + 3} y="108" width="6" height="3.5" rx="1" fill="var(--color-gold)" opacity="0.8" />
            </g>
          ))}
        </g>
      </g>
    </svg>
  )
}

// Film reel slowly turning, used when there are no scenes yet.
export function ReelDoodle({ className = 'w-24' }) {
  return (
    <svg viewBox="0 0 100 80" className={className} aria-hidden="true">
      <path d="M50 66 C 70 74, 84 70, 98 62" fill="none" stroke="var(--color-scene)" strokeWidth="6" strokeDasharray="4 3" opacity="0.7" />
      <g className="spin-slow">
        <circle cx="38" cy="38" r="30" fill="var(--color-panel-2)" stroke="var(--color-scene)" strokeWidth="3" />
        {[0, 72, 144, 216, 288].map((angle) => (
          <circle
            key={angle}
            cx={38 + 16 * Math.cos((angle * Math.PI) / 180)}
            cy={38 + 16 * Math.sin((angle * Math.PI) / 180)}
            r="6.5"
            fill="var(--color-ink)"
            stroke="var(--color-scene)"
            strokeWidth="2"
          />
        ))}
        <circle cx="38" cy="38" r="4" fill="var(--color-scene)" />
      </g>
    </svg>
  )
}

// A director's megaphone calling out, used when no cast are added yet.
export function MegaphoneDoodle({ className = 'w-24' }) {
  return (
    <svg viewBox="0 0 100 80" className={className} aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 32 L52 16 L52 64 L14 48 Z" fill="var(--color-panel-2)" stroke="var(--color-cast)" strokeWidth="3" />
      <rect x="6" y="31" width="10" height="18" rx="3" fill="var(--color-cast)" />
      <path d="M24 52 L28 68 H36 L34 56" stroke="var(--color-cast)" strokeWidth="3" />
      <path className="wave" d="M62 28 Q70 40 62 52" stroke="var(--color-cast)" strokeWidth="3" />
      <path className="wave wave-2" d="M72 20 Q86 40 72 60" stroke="var(--color-cast)" strokeWidth="3" />
    </svg>
  )
}

// Full-screen loader shown while a screen gets its data.
export function Loader({ label = 'Rolling' }) {
  return (
    <div role="status" className="fade-in flex min-h-[80dvh] flex-col items-center justify-center gap-5 px-6 text-center">
      <ClapperDoodle className="w-40" />
      <div>
        <p className="font-display text-3xl tracking-[0.2em] text-paper">{label}…</p>
        <p lang="ml" className="mt-1 font-ml text-sm text-gold">
          തയ്യാറെടുക്കുന്നു
        </p>
      </div>
    </div>
  )
}

// The data loads instantly from localStorage, so without this the loader
// would just flash. We hold it for a moment on the first screen only, like
// an app's splash; moving between screens afterwards is immediate.
let introPlayed = false

export function useIntro(ms = 1100) {
  const [done, setDone] = useState(introPlayed)
  useEffect(() => {
    if (introPlayed) return
    const timer = setTimeout(() => {
      introPlayed = true
      setDone(true)
    }, ms)
    return () => clearTimeout(timer)
  }, [ms])
  return done
}
