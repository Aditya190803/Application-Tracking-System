'use client'

import { useUser } from '@stackframe/stack'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { ArrowRight } from '@/components/ui/icons'
import { useHistory } from '@/hooks/useHistory'
import type { HistoryItem } from '@/types/domain'

interface UserStats {
  resumeCount: number
  analysisCount: number
  coverLetterCount: number
  averageMatchScore: number | null
}

const tools = [
  {
    title: 'Cover letters',
    description: 'Write a letter for a job, in the tone and length you pick.',
    href: '/dashboard/cover-letter',
  },
  {
    title: 'Resume builder',
    description: 'Make a tailored LaTeX resume for one job.',
    href: '/dashboard/resume-builder',
  },
  {
    title: 'Resumes',
    description: 'Add a PDF, or remove one you no longer use.',
    href: '/dashboard/upload',
  },
]

function scoreOf(item: HistoryItem): number | null {
  try {
    const score = JSON.parse(item.result)?.matchScore
    return typeof score === 'number' ? score : null
  } catch {
    return null
  }
}

export default function DashboardPage() {
  const user = useUser()
  const firstName = user?.displayName?.split(' ')[0] || 'there'
  const [stats, setStats] = useState<UserStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { filterItems, isLoading: isLoadingHistory } = useHistory(12)
  const recentScans = filterItems('analysis').slice(0, 5)

  useEffect(() => {
    async function fetchStats() {
      if (!user?.id) {
        setIsLoading(false)
        return
      }

      try {
        const response = await fetch('/api/user-stats')
        if (response.ok) {
          const data = await response.json()
          setStats(data)
        }
      } catch (error) {
        console.error('Failed to fetch stats:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()
  }, [user?.id])

  const figures = [
    { label: 'resumes', value: stats?.resumeCount ?? 0 },
    { label: 'scans', value: stats?.analysisCount ?? 0 },
    { label: 'cover letters', value: stats?.coverLetterCount ?? 0 },
    { label: 'average match', value: stats?.averageMatchScore ? `${stats.averageMatchScore}%` : '–' },
  ]

  const hasResume = (stats?.resumeCount ?? 0) > 0

  return (
    <div className="mx-auto max-w-[81rem] px-5 pb-20 pt-10 sm:px-6 lg:px-12">
      <div className="mb-9 flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-[clamp(2rem,4vw,2.625rem)] font-semibold leading-tight tracking-[-0.035em]">Hi {firstName}.</h1>
          <p className="mt-1.5 max-w-[34em] text-[17px] text-muted-foreground">
            {hasResume || isLoading ? 'Paste a posting to see how your resume lines up with it.' : 'Add your resume first. Then you can scan it against any posting.'}
          </p>
        </div>
        <Button asChild size="lg">
          <Link href={hasResume || isLoading ? '/dashboard/analysis' : '/dashboard/upload'}>
            {hasResume || isLoading ? 'Start a scan' : 'Add a resume'}
          </Link>
        </Button>
      </div>

      <dl className="mb-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border lg:grid-cols-4" aria-label="Your numbers">
        {figures.map((figure) => (
          <div key={figure.label} className="flex flex-col-reverse justify-end bg-card px-6 py-5">
            <dt className="mt-1 text-[15px] text-muted-foreground">{figure.label}</dt>
            <dd className="text-[40px] font-semibold leading-none tracking-[-0.045em]">
              {isLoading ? <span className="inline-block h-9 w-12 animate-pulse rounded-md bg-secondary" /> : figure.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-12">
        <section>
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-[-0.02em]">Recent scans</h2>
            <Link href="/dashboard/history" className="text-[15px] text-muted-foreground underline underline-offset-4 hover:text-foreground">All history</Link>
          </div>
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            {isLoadingHistory ? (
              <div className="space-y-4 p-6" role="status" aria-label="Loading your scans">
                {[0, 1, 2].map((row) => <div key={row} className="h-6 animate-pulse rounded-md bg-secondary" />)}
              </div>
            ) : recentScans.length === 0 ? (
              <p className="p-6 text-muted-foreground">Your scans will show up here, so you can compare jobs.</p>
            ) : (
              <ul>
                {recentScans.map((scan) => {
                  const score = scoreOf(scan)
                  const job = scan.type === 'analysis' ? scan.jobTitle : undefined
                  return (
                    <li key={scan.id} className="border-b border-border last:border-b-0">
                      <Link href={`/dashboard/analysis/${scan.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 px-5 py-4 hover:bg-background focus-visible:-outline-offset-2 sm:grid-cols-[minmax(0,1fr)_7rem_3.5rem] sm:px-6">
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{job || (scan.resumeName ? `Scan of ${scan.resumeName}` : 'Resume scan')}</span>
                          <span className="block truncate text-sm text-muted-foreground">
                            {[scan.companyName, new Date(scan.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })].filter(Boolean).join(', ')}
                          </span>
                        </span>
                        <span aria-hidden="true" className="hidden h-1.5 overflow-hidden rounded-sm bg-secondary sm:block">
                          <span className="block h-full bg-primary" style={{ width: `${score ?? 0}%` }} />
                        </span>
                        <span className="text-right text-lg font-semibold tracking-[-0.02em]">{score === null ? '–' : `${score}%`}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </section>

        <nav aria-label="Tools">
          <h2 className="mb-3 text-xl font-semibold tracking-[-0.02em]">Other tools</h2>
          <ul className="border-t border-border">
            {tools.map((tool) => (
              <li key={tool.href} className="border-b border-border">
                <Link href={tool.href} className="group flex items-center justify-between gap-4 py-4">
                  <span className="min-w-0">
                    <span className="block font-medium group-hover:text-primary">{tool.title}</span>
                    <span className="block text-[15px] text-muted-foreground">{tool.description}</span>
                  </span>
                  <ArrowRight className="text-muted-foreground group-hover:text-primary" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  )
}
