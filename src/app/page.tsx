'use client'

import { useUser } from '@stackframe/stack'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { SiteFooter } from '@/components/layout'

const covered = 'kw kw-covered'
const missing = 'kw kw-missing'

const steps = [
  {
    title: 'Add your resume',
    body: 'Upload a PDF once. We keep the text so you can scan it against any job.',
  },
  {
    title: 'Paste the job posting',
    body: 'Use the whole posting, not a summary. The more of it we read, the better the match.',
  },
  {
    title: 'Read the scan',
    body: 'You get a match score, the keywords you cover, the ones you miss, and what to change first.',
  },
]

const tools = [
  {
    title: 'Cover letters',
    body: 'Write a letter for the same job, in a professional, friendly or enthusiastic tone, at the length you pick. Export it as a Word file.',
  },
  {
    title: 'Resume builder',
    body: 'Turn your resume into a tailored LaTeX resume for one job, then edit it and download the PDF.',
  },
  {
    title: 'History',
    body: 'Every scan, letter and tailored resume is saved, so you can compare jobs and reuse what worked.',
  },
]

export default function HomePage() {
  const user = useUser()
  const router = useRouter()

  useEffect(() => {
    if (user) {
      router.replace('/dashboard')
    }
  }, [user, router])

  return (
    <div className="bg-background">
      {/* Opening: the posting, scanned */}
      <section className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-14 gap-y-12 px-5 pb-24 pt-10 sm:px-6 lg:pt-16">
        <div className="min-w-0 flex-[1_1_380px]">
          <h1 className="mb-6 text-[clamp(2.5rem,5.6vw,4.25rem)] font-extrabold leading-[1.02] tracking-[-0.03em]">
            Scan the job posting against your resume.
          </h1>
          <p className="mb-8 max-w-[32em] text-[19px] leading-relaxed text-muted-foreground">
            We read the posting the way screening software does, then show which of its keywords your resume covers and which it doesn&apos;t.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="inline-flex min-h-13 items-center rounded-full bg-primary px-7 text-[17px] font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Scan my resume
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex min-h-13 items-center rounded-full border-[1.5px] border-foreground px-7 text-[17px] font-semibold hover:bg-foreground/5"
            >
              See how it works
            </Link>
          </div>
        </div>

        <figure className="m-0 min-w-0 flex-[1_1_440px]">
          <div className="relative overflow-hidden rounded-[14px] bg-card p-7 text-[15px] leading-[1.9]">
            <div className="scan-beam" aria-hidden="true" />
            <p className="mb-2.5 text-[17px] font-bold">Frontend Engineer, Northwind Labs</p>
            <p className="mb-2.5">
              You&apos;ll build our product in <span className={covered}>React</span> and{' '}
              <span className={covered}>TypeScript</span> on <span className={covered}>Next.js</span>, talking to{' '}
              <span className={covered}>REST APIs</span> and a <span className={missing}>GraphQL</span> gateway.
            </p>
            <p className="mb-2.5">
              You write tests that matter, including end-to-end tests in <span className={missing}>Playwright</span>. You
              care about <span className={covered}>accessibility</span> and have shipped components for{' '}
              <span className={missing}>design systems</span>.
            </p>
            <p className="m-0">
              Strong <span className={covered}>TypeScript</span> and <span className={covered}>Git</span> habits expected.
            </p>
            <div className="mt-5 flex flex-wrap gap-5 border-t border-border pt-4 text-sm">
              <span><span className={covered}>7</span> covered</span>
              <span><span className={missing}>3</span> missing</span>
            </div>
          </div>
          <figcaption className="mt-2.5 text-sm text-muted-foreground">An example scan of a sample posting</figcaption>
        </figure>
      </section>

      {/* What a scan gives you */}
      <section className="bg-ink px-5 py-20 text-ink-foreground sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-x-16 gap-y-12">
          <div className="min-w-0 flex-[1_1_320px]">
            <h2 className="mb-4 text-[clamp(2rem,4vw,2.75rem)] font-extrabold leading-[1.05] tracking-[-0.02em]">
              One scan, three answers.
            </h2>
            <p className="max-w-[28em] text-lg leading-relaxed text-ink-muted">
              How close you are, what the posting wants that your resume doesn&apos;t say, and the edits that close the gap.
            </p>
          </div>
          <div className="min-w-0 flex-[1.4_1_440px]">
            <div className="flex flex-wrap items-end gap-x-10 gap-y-6 border-b border-ink-line pb-8">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-[88px] font-extrabold leading-none tracking-[-0.04em]">72</span>
                  <span className="text-xl text-ink-muted">% match</span>
                </div>
                <div className="mt-4 h-2.5 w-64 max-w-full overflow-hidden rounded-full bg-ink-raised">
                  <div className="h-full w-[72%] bg-signal" />
                </div>
              </div>
              <p className="m-0 max-w-[18em] text-[17px] leading-relaxed text-ink-muted">
                7 of the posting&apos;s 10 keywords are already in your resume.
              </p>
            </div>
            <ul className="m-0 list-none p-0 text-[17px] leading-relaxed">
              <li className="border-b border-ink-line py-4">Add a line on end-to-end testing with Playwright, if you&apos;ve used it.</li>
              <li className="border-b border-ink-line py-4">Name the design system work from your checkout project.</li>
              <li className="py-4">Put TypeScript in your summary. The posting asks for it twice.</li>
            </ul>
            <p className="mt-2 text-sm text-ink-muted">Example result</p>
          </div>
        </div>
      </section>

      {/* The sequence */}
      <section className="mx-auto max-w-6xl px-5 py-24 sm:px-6">
        <h2 className="mb-12 max-w-[16em] text-[clamp(2rem,4vw,2.75rem)] font-extrabold leading-[1.05] tracking-[-0.02em]">
          From resume to scan in three steps.
        </h2>
        <ol className="m-0 grid list-none gap-x-10 gap-y-10 p-0 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="border-t-2 border-foreground pt-5">
              <span className="mb-3 block text-[15px] font-semibold text-muted-foreground">Step {index + 1}</span>
              <h3 className="mb-2 text-xl font-bold">{step.title}</h3>
              <p className="m-0 text-[17px] leading-relaxed text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Tools that use the same scan */}
      <section className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-x-16 gap-y-10 px-5 py-24 sm:px-6">
          <h2 className="min-w-0 flex-[1_1_300px] text-[clamp(2rem,4vw,2.75rem)] font-extrabold leading-[1.05] tracking-[-0.02em]">
            Then finish the application in the same place.
          </h2>
          <dl className="m-0 min-w-0 flex-[1.4_1_440px]">
            {tools.map((tool) => (
              <div key={tool.title} className="border-b border-border py-5 first:pt-0 last:border-b-0">
                <dt className="mb-1.5 text-xl font-bold">{tool.title}</dt>
                <dd className="m-0 text-[17px] leading-relaxed text-muted-foreground">{tool.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Close */}
      <section className="px-5 pb-24 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 rounded-[18px] bg-card px-7 py-10 sm:px-10">
          <h2 className="m-0 max-w-[18em] text-[clamp(1.75rem,3vw,2.25rem)] font-extrabold leading-tight tracking-[-0.02em]">
            Have a job posting open? Scan it now.
          </h2>
          <Link
            href="/dashboard"
            className="inline-flex min-h-13 items-center rounded-full bg-primary px-7 text-[17px] font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Scan my resume
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
