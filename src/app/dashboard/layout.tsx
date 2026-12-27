'use client'

import { useStackApp, useUser } from '@stackframe/stack'
import { type ReactNode, useEffect } from 'react'

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const app = useStackApp()
  const user = useUser()

  // Signed-out visitors go to sign-in and come back to the page they opened. Stack reads
  // that page from the address bar, which a link click only updates once the new page is
  // on screen, so this waits for an effect instead of redirecting while rendering.
  useEffect(() => {
    if (!user) void app.getUser({ or: 'redirect' })
  }, [app, user])

  return user ? children : null
}
