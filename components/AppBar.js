// The top bar of every screen, like a native app: slate stripes, a title,
// actions on the right, and an optional row underneath (e.g. tabs).
// Sticky, so the actions are always reachable.
export default function AppBar({ title, subtitle, left, right, bottom }) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-ink/85 pt-[env(safe-area-inset-top)] backdrop-blur-lg">
      <div className="slate-bar" aria-hidden="true" />
      <div className="mx-auto flex max-w-xl items-center gap-3 px-4 py-2.5">
        {left}
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-2xl leading-none tracking-wide">{title}</p>
          {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
        </div>
        {right}
      </div>
      {bottom && <div className="mx-auto max-w-xl px-4 pb-3">{bottom}</div>}
    </header>
  )
}

// The app's mark: a tiny gold clapperboard.
export function LogoMark() {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold text-ink" aria-hidden="true">
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
        <path d="M3 10h18v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9Zm.3-2.6L2.8 5.5a1 1 0 0 1 .7-1.2l14.5-3.9a1 1 0 0 1 1.2.7l.5 1.9L3.3 7.4Z" />
      </svg>
    </span>
  )
}
