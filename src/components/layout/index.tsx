"use client"

import { UserButton, useUser } from '@stackframe/stack'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { cn } from '@/lib/utils'

const navigation = [
  { name: 'Home', href: '/dashboard' },
  { name: 'Resumes', href: '/dashboard/upload' },
  { name: 'Scan', href: '/dashboard/analysis' },
  { name: 'Cover letters', href: '/dashboard/cover-letter' },
  { name: 'Resume builder', href: '/dashboard/resume-builder' },
  { name: 'History', href: '/dashboard/history' },
]

const SOURCE_URL = 'https://github.com/Aditya190803/Application-Tracking-System'

function isActive(pathname: string, href: string) {
  if (href === '/dashboard') return pathname === '/dashboard'
  return pathname === href || pathname.startsWith(`${href}/`)
}

/** The brand mark: lines of a resume, checked. */
export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <rect width="24" height="24" rx="6" fill="var(--primary)" />
      <g fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6.5 8h11M6.5 12h7M6.5 16h4" />
        <path d="M14 16.2l1.8 1.8 3.2-3.6" />
      </g>
    </svg>
  )
}

export function TopNav() {
  const user = useUser()
  const pathname = usePathname()

  const listRef = useRef<HTMLUListElement>(null)
  const inApp = Boolean(user) && pathname.startsWith('/dashboard')

  // On a phone the tabs scroll sideways, so bring the current one into view
  useEffect(() => {
    const list = listRef.current
    const current = list?.querySelector<HTMLElement>('[aria-current="page"]')
    if (list && current) {
      list.scrollLeft = current.offsetLeft - list.offsetLeft - (list.clientWidth - current.offsetWidth) / 2
    }
  }, [pathname, inApp])

  return (
    <header className={cn('relative z-40', inApp && 'border-b border-border bg-card')}>
      <div className="mx-auto flex max-w-[81rem] flex-wrap items-center gap-x-10 px-5 sm:px-6 lg:px-12">
        <Link href={user ? '/dashboard' : '/'} className="flex h-16 items-center gap-2.5 text-lg font-semibold tracking-[-0.02em] lg:h-[76px]">
          <BrandMark />
          ATS
        </Link>

        {inApp ? (
          <nav aria-label="App" className="order-last w-full min-w-0 lg:order-none lg:w-auto">
            <ul ref={listRef} className="-mx-1 flex gap-6 overflow-x-auto px-1 text-[15px] [scrollbar-width:none]">
              {navigation.map((item) => {
                const active = isActive(pathname, item.href)
                return (
                  <li key={item.href} className="shrink-0">
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex h-11 items-center border-b-2 lg:h-[76px]',
                        active ? 'border-primary font-medium text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {item.name}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        ) : (
          <nav aria-label="Main" className="hidden gap-7 text-[15px] text-muted-foreground md:flex">
            <Link href="/how-it-works" className="hover:text-foreground">How it works</Link>
            <Link href="/#questions" className="hover:text-foreground">Questions</Link>
            <a href={SOURCE_URL} className="hover:text-foreground">GitHub</a>
          </nav>
        )}

        <div className="ml-auto flex items-center gap-5 text-[15px]">
          {user ? (
            <>
              <span className="hidden text-muted-foreground xl:inline">{user.displayName || 'Signed in'}</span>
              <UserButton />
            </>
          ) : (
            <>
              <Link href="/handler/login" className="hover:text-primary">Sign in</Link>
              <Link href="/handler/signup" className="inline-flex min-h-9 items-center rounded-lg bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                Scan my resume
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

/** Shared page footer for public pages. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[81rem] flex-wrap items-center justify-between gap-4 px-5 py-8 text-[15px] text-muted-foreground sm:px-6 lg:px-12">
        <span className="flex items-center gap-2.5 font-semibold text-foreground">
          <BrandMark />
          ATS
        </span>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/how-it-works" className="hover:text-foreground">How it works</Link>
          <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
          <Link href="/terms" className="hover:text-foreground">Terms</Link>
          <Link href="/contact" className="hover:text-foreground">Contact</Link>
          <a href={SOURCE_URL} className="hover:text-foreground">GitHub</a>
        </nav>
        <span>© {new Date().getFullYear()} ATS</span>
      </div>
    </footer>
  )
}
