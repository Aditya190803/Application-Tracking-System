'use client'

import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { type Block, countKeywords, type Keyword, markText, toBlocks, toKeywords } from '@/lib/keyword-map'
import { measureRibbons, type Ribbon } from '@/lib/ribbons'
import { cn } from '@/lib/utils'

interface SideBySideProps {
  posting: string
  /** The resume's text, or null when it is no longer saved. */
  resume: string | null
  matched: string[]
  missing: string[]
  postingLabel?: string
  resumeLabel?: string
  /** Gives each page a fixed height that scrolls, for real postings and resumes of any length. */
  scroll?: boolean
  /** Adds a list of the keywords under the pages. Each one finds itself in both. */
  finder?: boolean
}

type Side = 'posting' | 'resume'

export function SideBySide({
  posting,
  resume,
  matched,
  missing,
  postingLabel,
  resumeLabel,
  scroll = false,
  finder = false,
}: SideBySideProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [ribbons, setRibbons] = useState<Ribbon[]>([])
  const [active, setActive] = useState<string | null>(null)

  const view = useMemo(() => {
    const keywords = toKeywords(matched, missing)
    const postingBlocks = toBlocks(posting)
    const resumeBlocks = resume ? toBlocks(resume) : []
    const inPosting = countKeywords(postingBlocks, keywords)
    const inResume = countKeywords(resumeBlocks, keywords)
    return {
      keywords,
      postingBlocks,
      resumeBlocks,
      inPosting,
      missing: keywords.filter((keyword) => keyword.status === 'missing'),
      // Covered, but in other words, so there is no line on the resume to point at
      reworded: keywords.filter((keyword) => keyword.status === 'covered' && !inResume.has(keyword.id)),
    }
  }, [posting, resume, matched, missing])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setRibbons(measureRibbons(root)))
    }

    const observer = new ResizeObserver(update)
    observer.observe(root)
    root.querySelectorAll('[data-page]').forEach((page) => observer.observe(page))
    // Scroll doesn't bubble, so listen on the way down
    root.addEventListener('scroll', update, { capture: true, passive: true })
    void document.fonts?.ready.then(update)
    update()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      root.removeEventListener('scroll', update, { capture: true })
    }
  }, [view])

  const find = useCallback((keywordId: string) => {
    setActive((current) => (current === keywordId ? null : keywordId))
    rootRef.current?.querySelectorAll<HTMLElement>('[data-scroll]').forEach((page) => {
      const mark = page.querySelector(`[data-keyword="${keywordId}"], [data-target="${keywordId}"]`)
      if (!mark) return
      const offset = mark.getBoundingClientRect().top - page.getBoundingClientRect().top
      page.scrollTo({ top: page.scrollTop + offset - page.clientHeight / 2, behavior: 'smooth' })
    })
  }, [])

  const hover = { active, onHover: setActive }

  return (
    <div>
      <div ref={rootRef} className="relative grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(150px,21.6%)_minmax(0,1fr)] lg:gap-0">
        <Page side="posting" title="Job posting" label={postingLabel} scroll={scroll}>
          <div data-scroll={scroll || undefined} tabIndex={scroll ? 0 : undefined} role={scroll ? 'region' : undefined} aria-label={scroll ? 'Job posting' : undefined} className={cn('px-5 pb-6 pt-5 sm:px-6', scroll && 'relative min-h-0 flex-1 overflow-y-auto custom-scroll')}>
            <Blocks blocks={view.postingBlocks} keywords={view.keywords} side="posting" {...hover} />
          </div>
        </Page>

        <Page side="resume" title="Your resume" label={resumeLabel} scroll={scroll} className="lg:col-start-3">
          <div data-scroll={scroll || undefined} tabIndex={scroll ? 0 : undefined} role={scroll ? 'region' : undefined} aria-label={scroll ? 'Your resume' : undefined} className={cn('px-5 pb-7 pt-6 sm:px-7', resume && 'flex-1', scroll && 'relative min-h-0 overflow-y-auto custom-scroll')}>
            {resume ? (
              <div className="resume-type">
                <Blocks blocks={view.resumeBlocks} keywords={view.keywords} side="resume" {...hover} />
              </div>
            ) : (
              <p className="m-0 text-[15px] text-muted-foreground">
                This resume isn&apos;t saved any more, so its text can&apos;t be shown. The keywords below are from the scan.
              </p>
            )}
          </div>
          <Notes title={resume ? 'Covered in other words' : 'On your resume'} keywords={view.reworded} tone="covered" roomy={!resume} {...hover} />
          <Notes title="Not on your resume yet" keywords={view.missing} tone="missing" {...hover} />
        </Page>

        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block">
          {ribbons.map((ribbon) => {
            const faded = active !== null && active !== ribbon.keywordId
            return (
              <g key={ribbon.id} className={cn('transition-opacity duration-150', ribbon.status === 'missing' ? 'fill-warn' : 'fill-primary', faded && 'opacity-15')}>
                <path d={ribbon.path} fillOpacity={active === ribbon.keywordId ? 0.42 : ribbon.status === 'missing' ? 0.26 : 0.17} />
                <path d={ribbon.ticks} />
              </g>
            )
          })}
        </svg>
      </div>

      {finder && view.keywords.length > 0 && (
        <Finder keywords={view.keywords} counts={view.inPosting} active={active} onFind={find} />
      )}
    </div>
  )
}

interface PageProps {
  side: Side
  title: string
  label?: string
  scroll: boolean
  className?: string
  children: ReactNode
}

function Page({ side, title, label, scroll, className, children }: PageProps) {
  return (
    <section
      data-page={side}
      className={cn(
        'flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card',
        scroll && 'max-h-[75vh] lg:h-[46rem] lg:max-h-none',
        className
      )}
    >
      <header className="flex items-baseline justify-between gap-4 border-b border-border px-5 py-3 text-[15px] sm:px-6">
        <h2 className="shrink-0 font-semibold">{title}</h2>
        {label && <span className="truncate text-muted-foreground">{label}</span>}
      </header>
      {children}
    </section>
  )
}

interface HoverProps {
  active: string | null
  onHover: (keywordId: string | null) => void
}

const blockClass: Record<Side, Record<Block['kind'], string>> = {
  posting: {
    title: 'text-[17px] font-semibold',
    meta: 'mt-1 text-muted-foreground',
    heading: 'mt-5 font-semibold',
    row: 'mt-3 flex justify-between gap-4 font-medium',
    sub: 'text-muted-foreground',
    item: 'relative mt-1.5 pl-4 before:absolute before:left-0 before:top-[0.65em] before:size-1 before:rounded-full before:bg-input',
    text: 'mt-1.5',
  },
  resume: {
    title: 'text-center text-[26px] leading-tight',
    meta: 'mt-1 whitespace-pre-wrap text-center text-[13.5px]',
    heading: 'mb-2 mt-5 border-b border-foreground pb-0.5 text-[17px] font-bold',
    row: 'mt-2 flex justify-between gap-4 font-bold',
    sub: 'italic',
    item: 'relative mt-0.5 pl-[22px] before:absolute before:left-[7px] before:top-[0.6em] before:size-[5px] before:rounded-full before:bg-foreground',
    text: 'mt-1',
  },
}

function Blocks({ blocks, keywords, side, active, onHover }: { blocks: Block[]; keywords: Keyword[]; side: Side } & HoverProps) {
  const targets = new Set<string>()
  return (
    <div className="text-[15px] leading-[1.65] [overflow-wrap:anywhere]">
      {blocks.map((block, blockIndex) => (
        <div key={blockIndex} className={blockClass[side][block.kind]}>
          <span>
            {markText(block.text, keywords).map(({ text, keyword }, index) => {
              if (!keyword || (side === 'resume' && keyword.status === 'missing')) return text
              const first = side === 'resume' && !targets.has(keyword.id)
              if (first) targets.add(keyword.id)
              return (
                <mark
                  key={index}
                  data-keyword={keyword.id}
                  data-status={keyword.status}
                  data-target={first ? keyword.id : undefined}
                  onMouseEnter={() => onHover(keyword.id)}
                  onMouseLeave={() => onHover(null)}
                  className={cn('kw', keyword.status === 'missing' ? 'kw-missing' : 'kw-covered', active === keyword.id && 'kw-active')}
                >
                  {text}
                </mark>
              )
            })}
          </span>
          {block.aside && <span className="shrink-0 font-normal">{block.aside}</span>}
        </div>
      ))}
    </div>
  )
}

function Notes({ title, keywords, tone, roomy = false, active, onHover }: { title: string; keywords: Keyword[]; tone: Keyword['status']; roomy?: boolean } & HoverProps) {
  if (keywords.length === 0) return null
  return (
    <div data-scroll className={cn('overflow-y-auto border-t px-5 pb-3 pt-3.5 custom-scroll sm:px-7', roomy ? 'min-h-0 flex-1' : 'max-h-44 shrink-0', tone === 'missing' ? 'border-missing bg-missing/40' : 'border-border bg-covered/35')}>
      <h3 className={cn('mb-1 text-sm font-medium', tone === 'missing' ? 'text-missing-foreground' : 'text-covered-foreground')}>{title}</h3>
      <ul>
        {keywords.map((keyword) => (
          <li
            key={keyword.id}
            data-target={keyword.id}
            onMouseEnter={() => onHover(keyword.id)}
            onMouseLeave={() => onHover(null)}
            className={cn('py-1 text-[15px] font-semibold', tone === 'missing' ? 'text-missing-foreground' : 'text-covered-foreground', active === keyword.id && 'underline underline-offset-4')}
          >
            {keyword.label}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Finder({ keywords, counts, active, onFind }: { keywords: Keyword[]; counts: Map<string, number>; active: string | null; onFind: (keywordId: string) => void }) {
  const groups = [
    { title: 'Missing', keywords: keywords.filter((keyword) => keyword.status === 'missing') },
    { title: 'Covered', keywords: keywords.filter((keyword) => keyword.status === 'covered') },
  ].filter((group) => group.keywords.length > 0)

  return (
    <section aria-label="Keywords" className="mt-4 rounded-xl border border-border bg-card px-5 py-5 sm:px-6">
      <p className="mb-4 text-[15px] text-muted-foreground">Pick a keyword to find it in both. The number is how often the posting uses it.</p>
      <div className="grid gap-6 lg:grid-cols-2">
        {groups.map((group) => (
          <div key={group.title}>
            <h3 className="mb-2 text-[15px] font-semibold">
              {group.title} <span className="font-normal text-muted-foreground">{group.keywords.length}</span>
            </h3>
            <ul className="flex flex-wrap gap-2">
              {group.keywords.map((keyword) => (
                <li key={keyword.id}>
                  <button
                    type="button"
                    aria-pressed={active === keyword.id}
                    onClick={() => onFind(keyword.id)}
                    className={cn(
                      'flex min-h-9 items-center gap-2 rounded-md px-3 text-left text-[15px] font-medium',
                      keyword.status === 'missing' ? 'bg-missing text-missing-foreground' : 'bg-covered text-covered-foreground',
                      active === keyword.id && 'outline-2 outline-offset-1 outline-current'
                    )}
                  >
                    {keyword.label}
                    {counts.has(keyword.id) && <span className="font-normal">{counts.get(keyword.id)}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
