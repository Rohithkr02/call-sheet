import Link from 'next/link'
import Icon from './Icon'

// App-style tab bar pinned to the bottom of the screen. Each tab is a big
// target (full width share, 56px tall), easy to hit with a thumb.
export const tabClass = (active) =>
  `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold tracking-wide transition-colors ${
    active ? 'text-gold' : 'text-muted hover:text-paper'
  }`

export function NavLink({ href, icon, label, active = false }) {
  return (
    <Link href={href} className={tabClass(active)} aria-current={active ? 'page' : undefined}>
      <Icon name={icon} className="h-6 w-6" />
      {label}
    </Link>
  )
}

export function NavButton({ onClick, icon, label }) {
  return (
    <button type="button" onClick={onClick} className={tabClass(false)}>
      <Icon name={icon} className="h-6 w-6" />
      {label}
    </button>
  )
}

export default function BottomNav({ children }) {
  return (
    <nav
      aria-label="Main"
      className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg"
    >
      <div className="mx-auto flex max-w-xl items-stretch gap-1 px-2 py-1">{children}</div>
    </nav>
  )
}
