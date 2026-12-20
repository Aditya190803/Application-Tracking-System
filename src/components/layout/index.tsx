"use client"

import { UserButton, useUser } from '@stackframe/stack'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navigation = [
  { name: 'Home', href: '/dashboard' },
  { name: 'Resumes', href: '/dashboard/upload' },
  { name: 'Scan', href: '/dashboard/analysis' },
  { name: 'Cover letters', href: '/dashboard/cover-letter' },
  { name: 'Resume builder', href: '/dashboard/resume-builder' },
  { name: 'History', href: '/dashboard/history' },
]

function isActive(pathname: string, href: string) {
  if (href === '/dashboard') return pathname === '/dashboard'
  return pathname === href || pathname.startsWith(`${href}/`)
}

/** The brand mark: a frame with a scan line through it. */
export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className={className}>
      <rect x="1" y="1" width="20" height="20" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
      <line x1="1" y1="11" x2="21" y2="11" stroke="var(--signal)" strokeWidth="3" />
    </svg>
  )
}

/** Kept for layout compatibility. Navigation now lives in the top bar. */
export function Sidebar() {
  return null
}

export function TopNav() {
  const user = useUser()
  const pathname = usePathname()

  const inApp = Boolean(user) && pathname.startsWith('/dashboard')

  return (
    <header className={inApp ? 'border-b border-border bg-background' : 'bg-background'}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-6">
        <Link
          href={user ? '/dashboard' : '/'}
          className="flex items-center gap-2.5 text-[22px] font-extrabold tracking-[-0.02em] text-foreground"
        >
          <BrandMark />
          ATS
        </Link>

        {user ? (
          <div className="flex items-center gap-3">
            <span className="hidden text-[15px] text-muted-foreground sm:inline">{user.displayName || 'Signed in'}</span>
            <UserButton />
          </div>
        ) : (
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px] font-medium" aria-label="Main">
            <Link href="/how-it-works" className="hover:text-covered-foreground">How it works</Link>
            <Link href="/handler/login" className="hover:text-covered-foreground">Sign in</Link>
            <Link
              href="/handler/signup"
              className="rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Scan my resume
            </Link>
          </nav>
        )}
      </div>

      {inApp && (
        <nav aria-label="App" className="mx-auto max-w-6xl px-5 pb-3 sm:px-6">
          <ul className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 text-[15px] [scrollbar-width:none]">
            {navigation.map((item) => {
              const active = isActive(pathname, item.href)
              return (
                <li key={item.href} className="shrink-0">
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={
                      active
                        ? 'inline-flex min-h-10 items-center rounded-full bg-primary px-4 font-semibold text-primary-foreground'
                        : 'inline-flex min-h-10 items-center rounded-full px-4 text-muted-foreground hover:bg-secondary hover:text-foreground'
                    }
                  >
                    {item.name}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      )}
    </header>
  )
}

/** Shared page footer for public pages. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-[15px] text-muted-foreground sm:px-6">
        <span className="flex items-center gap-2 font-bold text-foreground">
          <BrandMark />
          ATS
        </span>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/how-it-works" className="hover:text-foreground">How it works</Link>
          <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
          <Link href="/terms" className="hover:text-foreground">Terms</Link>
          <Link href="/contact" className="hover:text-foreground">Contact</Link>
        </nav>
        <span>© {new Date().getFullYear()} ATS</span>
      </div>
    </footer>
  )
}
