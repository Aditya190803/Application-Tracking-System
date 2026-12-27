'use client'

import { useUser } from '@stackframe/stack'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type ReactNode, useEffect } from 'react'

import { SiteFooter } from '@/components/layout'
import { sampleChanges, sampleMatched, sampleMissing, samplePosting, sampleResume } from '@/components/scan/sample'
import { SideBySide } from '@/components/scan/SideBySide'
import { Verdict } from '@/components/scan/Verdict'
import { Button } from '@/components/ui/button'

const wrap = 'mx-auto max-w-[81rem] px-5 sm:px-6 lg:px-12'

const questions = [
  {
    question: 'Is this the score an employer sees?',
    answer:
      'No. Employers use many different systems, and most don’t share a score. This is an AI estimate of how closely your resume matches one posting, so use it to find gaps, not to predict a decision.',
  },
  {
    question: 'Which files can I upload?',
    answer: 'PDF resumes with selectable text, up to 20 MB. A scanned picture of a resume can’t be read.',
  },
  {
    question: 'Will it add things I haven’t done?',
    answer: 'It can suggest wording that goes too far. Read every suggestion and keep only what is true.',
  },
  {
    question: 'Can I see how it works?',
    answer: 'Yes. The source code is on GitHub.',
  },
]

/** Pale ribbons running behind the opening, like the ones that join the two pages. */
function Backdrop() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 620"
      preserveAspectRatio="none"
      className="absolute inset-x-0 top-0 -z-10 h-[38rem] w-full fill-primary"
    >
      <path fillOpacity=".045" d="M0 60C640 60 800 420 1440 420V500C800 500 640 140 0 140Z" />
      <path fillOpacity=".04" d="M0 330C620 330 820 40 1440 40V130C820 130 620 420 0 420Z" />
      <path fillOpacity=".035" d="M0 480C560 480 880 210 1440 210V260C880 260 560 530 0 530Z" />
      <path className="fill-warn" fillOpacity=".05" d="M0 215C600 215 840 560 1440 560V600C840 600 600 255 0 255Z" />
    </svg>
  )
}

function Tool({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <li className="flex flex-col rounded-xl border border-border bg-card">
      <div className="flex-1 p-6 text-[15px]" aria-hidden="true">{children}</div>
      <div className="border-t border-border p-6">
        <h3 className="mb-1.5 text-lg font-semibold tracking-[-0.015em]">{title}</h3>
        <p className="text-base leading-relaxed text-muted-foreground">{body}</p>
      </div>
    </li>
  )
}

function Choice({ label, options, picked }: { label: string; options: string[]; picked: number }) {
  return (
    <div className="mb-4">
      <p className="mb-1.5 font-medium">{label}</p>
      <div className="grid grid-cols-3 rounded-lg border border-border text-center text-sm">
        {options.map((option, index) => (
          <span key={option} className={index === picked ? 'rounded-[7px] bg-covered py-2 font-medium text-covered-foreground' : 'py-2 text-muted-foreground'}>
            {option}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function HomePage() {
  const user = useUser()
  const router = useRouter()

  useEffect(() => {
    if (user) {
      router.replace('/dashboard')
    }
  }, [user, router])

  return (
    <div className="relative isolate overflow-x-clip">
      <div className="absolute inset-x-0 -top-20 -z-10">
        <Backdrop />
      </div>

      <section className={`${wrap} pb-20 pt-8 lg:pt-14`}>
        <div className="mb-9 lg:mb-14 lg:text-center">
          <h1 className="max-w-[12em] text-[42px] font-semibold leading-[1.03] tracking-[-0.045em] sm:text-[56px] lg:mx-auto lg:text-[68px]">
            Put your resume and the job side by side.
          </h1>
          <p className="mb-7 mt-5 max-w-[33em] text-[17px] leading-normal text-muted-foreground lg:mx-auto lg:text-[19px]">
            ATS joins every keyword in the posting to the line on your resume that covers it. The ones your resume is missing get their own list.
          </p>
          <div className="flex flex-wrap gap-2.5 lg:justify-center">
            <Button asChild size="lg">
              <Link href="/dashboard">Scan my resume</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/how-it-works">How it works</Link>
            </Button>
          </div>
        </div>

        <SideBySide
          posting={samplePosting}
          resume={sampleResume}
          matched={sampleMatched}
          missing={sampleMissing}
          postingLabel="Northwind Labs"
          resumeLabel="asha-rao-resume.pdf"
        />
        <div className="mt-4 lg:mt-11">
          <Verdict score={72} note="7 of 10 keywords covered" changes={sampleChanges} />
        </div>
        <p className="mt-4 text-sm text-muted-foreground">Sample scan. The person and the companies on this page are made up.</p>
      </section>

      <section className="border-t border-border">
        <div className={`${wrap} py-20 lg:py-24`}>
          <h2 className="mb-10 max-w-[17em] text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] lg:text-[42px]">
            Finish the application from the same scan.
          </h2>
          <ul className="grid gap-4 lg:grid-cols-3">
            <Tool title="Tailored resume" body="Rebuild your resume for one job in LaTeX, edit it and download the PDF. Every version is kept.">
              <pre className="overflow-hidden font-mono text-[13px] leading-[1.9] text-muted-foreground">
                {'\\resumeItem{Started the '}
                <span className="kw kw-covered">design system</span>
                {'\n  used by three product teams}\n\\resumeItem{Moved order history\n  off older REST APIs}'}
              </pre>
            </Tool>
            <Tool title="Cover letter" body="Write a letter for the same job. Pick how it sounds and how long it is, then download it as a PDF or Word file.">
              <Choice label="Tone" options={['Professional', 'Friendly', 'Enthusiastic']} picked={1} />
              <Choice label="Length" options={['Concise', 'Standard', 'Detailed']} picked={0} />
            </Tool>
            <Tool title="History" body="Every scan, letter and tailored resume is saved to your account, so you can compare jobs.">
              <ul>
                {[
                  ['Frontend Engineer, Northwind Labs', 72],
                  ['UI Engineer, Fernhill', 81],
                  ['Web Developer, Marlow & Sons', 58],
                ].map(([job, score]) => (
                  <li key={job} className="flex justify-between gap-4 border-b border-border py-3 first:pt-0 last:border-b-0">
                    <span className="truncate">{job}</span>
                    <span className="font-semibold">{score}%</span>
                  </li>
                ))}
              </ul>
            </Tool>
          </ul>
        </div>
      </section>

      <section id="questions" className="border-t border-border">
        <div className={`${wrap} grid gap-10 py-20 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-20 lg:py-24`}>
          <h2 className="text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] lg:text-[42px]">Questions</h2>
          <dl>
            {questions.map(({ question, answer }) => (
              <div key={question} className="border-t border-border py-6 first:border-t-0 first:pt-0 last:pb-0">
                <dt className="mb-1.5 text-lg font-semibold tracking-[-0.015em]">{question}</dt>
                <dd className="max-w-[42em] text-[17px] leading-relaxed text-muted-foreground">{answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-border">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-6 py-16 lg:py-20`}>
          <h2 className="text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] lg:text-[42px]">Have a posting open? Check it now.</h2>
          <Button asChild size="lg">
            <Link href="/dashboard">Scan my resume</Link>
          </Button>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
