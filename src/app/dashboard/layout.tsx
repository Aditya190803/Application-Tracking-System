'use client'

import { useUser } from '@stackframe/stack'
import type { ReactNode } from 'react'

export default function DashboardLayout({ children }: { children: ReactNode }) {
  // Signed-out visitors go to sign-in and come back to the page they opened.
  useUser({ or: 'redirect' })

  return children
}
