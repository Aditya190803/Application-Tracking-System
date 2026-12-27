import Link from 'next/link'

import { SiteFooter } from '@/components/layout'

const workflowSteps = [
  {
    title: 'Add your base resume',
    description: 'Upload one strong PDF resume. We keep its text, so you can reuse it for every job you scan.',
    href: '/dashboard/upload',
    cta: 'Add a resume',
  },
  {
    title: 'Scan it against a job',
    description: 'Paste the full job posting. You get a match score, strengths, gaps, and the edits to make first.',
    href: '/dashboard/analysis',
    cta: 'Start a scan',
  },
  {
    title: 'Write the cover letter',
    description: 'Use the same resume and posting to write a cover letter, then export it in the format the application asks for.',
    href: '/dashboard/cover-letter',
    cta: 'Write a cover letter',
  },
]

const checklist = [
  'Paste the complete job posting, not a short summary.',
  'Keep the role title and company name in the posting you paste.',
  'Scan again after each change to your resume.',
  'Use History to compare jobs and reuse your best letters.',
]

export default function HowItWorksPage() {
  return (
    <div>
      <div className="mx-auto max-w-[81rem] px-5 pb-24 pt-10 sm:px-6 lg:px-12 lg:pt-14">
        <h1 className="mb-5 max-w-[14em] text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.035em]">
          How a scan works, and what to do with it.
        </h1>
        <p className="mb-16 max-w-[34em] text-[19px] leading-relaxed text-muted-foreground">
          Follow these three steps in order. Each one opens the tool you need.
        </p>

        <ol className="m-0 mb-20 grid list-none gap-x-10 gap-y-12 p-0 md:grid-cols-3">
          {workflowSteps.map((step, index) => (
            <li key={step.title} className="flex flex-col border-t border-border pt-5">
              <span className="mb-3 text-[15px] font-semibold text-muted-foreground">Step {index + 1}</span>
              <h2 className="mb-2 text-2xl font-semibold tracking-[-0.035em]">{step.title}</h2>
              <p className="mb-6 text-[17px] leading-relaxed text-muted-foreground">{step.description}</p>
              <Link
                href={step.href}
                className="mt-auto inline-flex min-h-11 w-fit items-center rounded-lg bg-primary px-5 text-[15px] font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {step.cta}
              </Link>
            </li>
          ))}
        </ol>

        <section className="flex flex-wrap gap-x-16 gap-y-8 rounded-xl border border-border bg-card p-7 sm:p-10">
          <div className="min-w-0 flex-[1_1_260px]">
            <h2 className="mb-2 text-2xl font-semibold tracking-[-0.035em]">Before every application</h2>
            <p className="m-0 text-[17px] leading-relaxed text-muted-foreground">Four habits that make the scan more accurate.</p>
          </div>
          <ul className="m-0 min-w-0 flex-[1.6_1_420px] list-none p-0">
            {checklist.map((item) => (
              <li key={item} className="flex gap-3 border-b border-border py-3.5 text-[17px] leading-relaxed last:border-b-0">
                <span className="kw kw-covered mt-1 h-5 shrink-0 px-1.5 text-xs" aria-hidden="true">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <SiteFooter />
    </div>
  )
}
