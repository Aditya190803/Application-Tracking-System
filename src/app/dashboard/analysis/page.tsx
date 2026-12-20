'use client'

import { AlertCircle, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { DraftRestoreBanner } from '@/components/dashboard/analysis/DraftRestoreBanner'
import { ResumeSelect } from '@/components/resume/ResumeSelect'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

const ANALYSIS_DRAFT_KEY = 'analysisDraft'

export default function AnalysisPage() {
  const initialDraft = useMemo(() => {
    if (typeof window === 'undefined') {
      return { jobDescription: '', restored: false }
    }

    const savedDraft = window.localStorage.getItem(ANALYSIS_DRAFT_KEY)
    if (!savedDraft) {
      return { jobDescription: '', restored: false }
    }

    try {
      const parsed = JSON.parse(savedDraft) as { jobDescription?: string }
      return { jobDescription: parsed.jobDescription ?? '', restored: Boolean(parsed.jobDescription) }
    } catch {
      window.localStorage.removeItem(ANALYSIS_DRAFT_KEY)
      return { jobDescription: '', restored: false }
    }
  }, [])

  const [jobDescription, setJobDescription] = useState(initialDraft.jobDescription)
  const [resumeText, setResumeText] = useState<string | null>(null)
  const [resumeName, setResumeName] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showDraftRestoreHint, setShowDraftRestoreHint] = useState(initialDraft.restored)
  const [draftStatus, setDraftStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [serverDraft, setServerDraft] = useState<{ jobDescription?: string } | null>(null)

  const router = useRouter()

  const handleResumeSelect = useCallback((text: string, name: string) => {
    setResumeText(text)
    setResumeName(name)
  }, [])

  const handleAnalyze = () => {
    if (!jobDescription.trim()) {
      setError('Please enter a job description')
      return
    }
    if (!resumeText) {
      setError('Please upload a resume first')
      return
    }

    setError(null)
    setIsAnalyzing(true)

    const payload = {
      resumeText,
      jobDescription: jobDescription.trim(),
      analysisType: 'match',
      resumeName,
      forceRegenerate: false,
      idempotencyKey: crypto.randomUUID(),
    }

    localStorage.setItem(ANALYSIS_DRAFT_KEY, JSON.stringify({
      jobDescription: jobDescription.trim(),
    }))
    void fetch('/api/drafts?kind=analysis', { method: 'DELETE' })
    sessionStorage.setItem('pendingAnalysisGeneration', JSON.stringify(payload))
    router.push('/dashboard/analysis/new')
  }

  const restoreDraft = () => {
    const savedDraft = localStorage.getItem(ANALYSIS_DRAFT_KEY)
    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft) as { jobDescription?: string }
        if (parsed.jobDescription) {
          setJobDescription(parsed.jobDescription)
          setShowDraftRestoreHint(false)
          return
        }
      } catch {
        localStorage.removeItem(ANALYSIS_DRAFT_KEY)
      }
    }

    if (serverDraft?.jobDescription) {
      setJobDescription(serverDraft.jobDescription)
      setShowDraftRestoreHint(false)
    }
  }

  useEffect(() => {
    if (initialDraft.restored) {
      return
    }

    let isMounted = true
    const loadServerDraft = async () => {
      try {
        const response = await fetch('/api/drafts?kind=analysis')
        if (!response.ok) {
          return
        }

        const data = await response.json()
        const draft = data?.draft as { jobDescription?: string } | null
        if (!isMounted || !draft?.jobDescription) {
          return
        }

        setServerDraft(draft)
        setShowDraftRestoreHint(true)
      } catch {
        // noop
      }
    }

    void loadServerDraft()
    return () => {
      isMounted = false
    }
  }, [initialDraft.restored])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const timeout = setTimeout(() => {
      const draftPayload = { jobDescription }
      window.localStorage.setItem(ANALYSIS_DRAFT_KEY, JSON.stringify(draftPayload))
      void fetch('/api/drafts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'analysis',
          draft: draftPayload,
        }),
      })
      setDraftStatus('saved')
    }, 300)

    return () => clearTimeout(timeout)
  }, [jobDescription])

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[clamp(2rem,4vw,2.75rem)] font-extrabold leading-tight tracking-[-0.02em]">Scan a job posting</h1>
          <p className="mt-2 max-w-[36em] text-[17px] leading-relaxed text-muted-foreground">
            Paste the posting and pick a resume. You get a match score, the keywords you cover and miss, and what to change first.
          </p>
        </div>
        <Link href="/how-it-works" className="text-[15px] font-semibold underline underline-offset-4 hover:text-covered-foreground">
          How scans work
        </Link>
      </div>

      {showDraftRestoreHint && <DraftRestoreBanner onRestore={restoreDraft} />}

      <div className="flex flex-wrap items-start gap-x-10 gap-y-8">
        <section className="min-w-0 flex-[999_1_560px]">
          <label htmlFor="job-description" className="mb-2 block text-[15px] font-semibold">
            Job description
          </label>
          <Textarea
            id="job-description"
            value={jobDescription}
            onChange={(e) => {
              setDraftStatus('saving')
              setJobDescription(e.target.value)
            }}
            placeholder="Paste the whole job posting here"
            className="min-h-[320px] resize-y text-[16px] leading-relaxed sm:min-h-[400px]"
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <p className="m-0 text-sm text-muted-foreground" aria-live="polite">
              {jobDescription.length.toLocaleString()} characters.{' '}
              {draftStatus === 'saving' ? 'Saving draft…' : draftStatus === 'saved' ? 'Draft saved.' : ''}
            </p>
            <Button
              type="button"
              size="lg"
              onClick={handleAnalyze}
              disabled={isAnalyzing || !jobDescription.trim() || !resumeText}
            >
              {isAnalyzing ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" aria-hidden="true" />
                  Scanning…
                </>
              ) : (
                'Scan my resume'
              )}
            </Button>
          </div>

          {error && (
            <div role="alert" className="mt-5 rounded-[12px] bg-missing p-4 text-missing-foreground">
              <p className="m-0 flex items-center gap-2 font-semibold">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {error}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setJobDescription((prev) => prev.slice(0, 3000))}>
                  Shorten the posting
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/dashboard/upload">Upload the resume again</Link>
                </Button>
              </div>
            </div>
          )}
        </section>

        <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-6 lg:sticky lg:top-6">
          <section className="relative z-30 rounded-[14px] bg-card p-5">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
              {resumeText ? (
                <CheckCircle className="h-5 w-5 text-signal" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              )}
              {resumeText ? 'Resume selected' : 'Pick a resume'}
            </h2>
            <ResumeSelect onSelect={handleResumeSelect} selectedName={resumeName ?? undefined} />
            {resumeText && (
              <p className="mb-0 mt-3 line-clamp-2 text-sm text-muted-foreground">
                {resumeText.substring(0, 140)}…
              </p>
            )}
          </section>

          <section>
            <h2 className="mb-2 text-[15px] font-semibold">For a more accurate scan</h2>
            <ul className="m-0 list-none p-0 text-[15px] leading-relaxed text-muted-foreground">
              <li className="border-b border-border py-2.5">Paste the complete posting, not only the summary bullets.</li>
              <li className="border-b border-border py-2.5">Keep responsibilities and requirements in the same paste.</li>
              <li className="py-2.5">Scan again after each change to your resume.</li>
            </ul>
          </section>

          <section className="rounded-[14px] border border-border p-5">
            <h2 className="mb-1 text-[15px] font-semibold">After the scan</h2>
            <p className="m-0 mb-3 text-[15px] text-muted-foreground">Write a cover letter for the same job.</p>
            <Link href="/dashboard/cover-letter" className="text-[15px] font-semibold underline underline-offset-4 hover:text-covered-foreground">
              Open cover letters
            </Link>
          </section>
        </aside>
      </div>
    </div>
  )
}
