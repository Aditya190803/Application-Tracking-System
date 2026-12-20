'use client'

import { useUser } from '@stackframe/stack'
import Link from 'next/link'
import { useEffect, useState } from 'react'

interface UserStats {
  resumeCount: number
  analysisCount: number
  coverLetterCount: number
  averageMatchScore: number | null
}

const tools = [
  {
    title: 'Resumes',
    description: 'Add a PDF, or pick which version to use.',
    href: '/dashboard/upload',
  },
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
    title: 'History',
    description: 'Open any past scan, letter or tailored resume.',
    href: '/dashboard/history',
  },
]

export default function DashboardPage() {
  const user = useUser()
  const firstName = user?.displayName?.split(' ')[0] || 'there'
  const [stats, setStats] = useState<UserStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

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
    <div className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-6">
      <h1 className="mb-8 text-[clamp(2rem,4vw,2.75rem)] font-extrabold leading-tight tracking-[-0.02em]">
        Hi {firstName}. {hasResume || isLoading ? 'Paste your next job posting.' : 'Start by adding your resume.'}
      </h1>

      {/* The one main action */}
      <section className="mb-12 flex flex-wrap items-center justify-between gap-6 rounded-[18px] bg-ink px-7 py-8 text-ink-foreground sm:px-9">
        <div className="min-w-0 max-w-[34em]">
          <h2 className="mb-2 text-2xl font-bold tracking-[-0.01em]">
            {hasResume || isLoading ? 'Scan a new job' : 'Add your resume'}
          </h2>
          <p className="m-0 text-[17px] leading-relaxed text-ink-muted">
            {hasResume || isLoading
              ? 'Paste the posting and pick a resume. You get a match score and the keywords you still need.'
              : 'Upload a PDF resume. Then you can scan it against any job posting.'}
          </p>
        </div>
        <Link
          href={hasResume || isLoading ? '/dashboard/analysis' : '/dashboard/upload'}
          className="inline-flex min-h-12 items-center rounded-full bg-signal px-6 text-base font-bold text-signal-foreground hover:bg-signal/90"
        >
          {hasResume || isLoading ? 'Start a scan' : 'Add a resume'}
        </Link>
      </section>

      <div className="flex flex-wrap gap-x-16 gap-y-12">
        {/* Figures */}
        <section className="min-w-0 flex-[1_1_260px]" aria-label="Your numbers">
          <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-7">
            {figures.map((figure) => (
              <div key={figure.label} className="flex flex-col-reverse">
                <dt className="mt-1.5 text-[15px] text-muted-foreground">{figure.label}</dt>
                <dd className="m-0 text-[44px] font-extrabold leading-none tracking-[-0.03em]">
                  {isLoading ? <span className="inline-block h-10 w-12 animate-pulse rounded-md bg-secondary" /> : figure.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Other tools */}
        <nav className="min-w-0 flex-[1.6_1_420px]" aria-label="Tools">
          <ul className="m-0 list-none p-0">
            {tools.map((tool) => (
              <li key={tool.href} className="border-b border-border last:border-b-0">
                <Link href={tool.href} className="group flex items-center justify-between gap-4 py-4">
                  <span className="min-w-0">
                    <span className="block text-lg font-bold group-hover:text-covered-foreground">{tool.title}</span>
                    <span className="block text-[15px] text-muted-foreground">{tool.description}</span>
                  </span>
                  <span className="shrink-0 text-[15px] font-semibold text-muted-foreground group-hover:text-foreground">Open</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  )
}
