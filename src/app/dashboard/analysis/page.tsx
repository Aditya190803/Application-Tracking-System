'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { DraftRestoreBanner } from '@/components/dashboard/analysis/DraftRestoreBanner'
import { ResumeSelect } from '@/components/resume/ResumeSelect'
import { Button } from '@/components/ui/button'
import { AlertCircle, Loader2 } from '@/components/ui/icons'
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
    <div className="mx-auto max-w-[81rem] px-5 pb-20 pt-10 sm:px-6 lg:px-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[clamp(2rem,4vw,2.625rem)] font-semibold leading-tight tracking-[-0.035em]">Scan a job posting</h1>
          <p className="mt-2 max-w-[36em] text-[17px] leading-relaxed text-muted-foreground">
            Paste the posting and pick a resume. The scan joins each keyword to the line that covers it.
          </p>
        </div>
        <Link href="/how-it-works" className="text-[15px] font-semibold underline underline-offset-4 hover:text-covered-foreground">
          How scans work
        </Link>
      </div>

      {showDraftRestoreHint && <DraftRestoreBanner onRestore={restoreDraft} />}

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        <section className="flex flex-col rounded-xl border border-border bg-card focus-within:border-primary">
          <div className="flex items-baseline justify-between gap-4 border-b border-border px-5 py-3 text-[15px] sm:px-6">
            <label htmlFor="job-description" className="font-semibold">Job description</label>
            <span className="text-sm text-muted-foreground" aria-live="polite">
              {draftStatus === 'saving' ? 'Saving draft…' : draftStatus === 'saved' && jobDescription ? 'Draft saved' : ''}
            </span>
          </div>
          <Textarea
            id="job-description"
            value={jobDescription}
            onChange={(e) => {
              setDraftStatus('saving')
              setJobDescription(e.target.value)
            }}
            placeholder="Paste the whole job posting here"
            className="min-h-[300px] flex-1 resize-none rounded-t-none rounded-b-xl border-0 bg-transparent px-5 py-5 text-[15px] leading-[1.65] focus:ring-0 sm:px-6 lg:min-h-[520px]"
          />
        </section>

        <section className="flex min-w-0 flex-col rounded-xl border border-border bg-card">
          <div className="flex items-baseline justify-between gap-4 border-b border-border px-5 py-3 text-[15px] sm:px-6">
            <h2 className="font-semibold">Your resume</h2>
            <Link href="/dashboard/upload" className="text-muted-foreground underline underline-offset-4 hover:text-foreground">Add another</Link>
          </div>
          <div className="relative z-30 px-5 pt-5 sm:px-6">
            <ResumeSelect onSelect={handleResumeSelect} selectedName={resumeName ?? undefined} />
          </div>
          <div className="relative min-h-[180px] flex-1">
            <div className="custom-scroll max-h-80 overflow-y-auto px-5 py-5 sm:px-6 lg:absolute lg:inset-0 lg:max-h-none">
              {resumeText ? (
                <p className="resume-type whitespace-pre-line text-[15px] leading-[1.6] [overflow-wrap:anywhere]">{resumeText}</p>
              ) : (
                <p className="text-[15px] text-muted-foreground">Pick a resume and its text shows here, so you can check that it was read correctly.</p>
              )}
            </div>
          </div>
        </section>
      </div>

      {error && (
        <div role="alert" className="mt-4 rounded-lg bg-missing p-4 text-missing-foreground">
          <p className="flex items-center gap-2 font-medium">
            <AlertCircle />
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

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[40em] text-[15px] text-muted-foreground">
          Paste the complete posting, with its responsibilities and requirements. The more of it there is, the better the match.
        </p>
        <Button type="button" size="lg" onClick={handleAnalyze} disabled={isAnalyzing || !jobDescription.trim() || !resumeText}>
          {isAnalyzing ? (
            <>
              <Loader2 className="animate-spin" />
              Scanning…
            </>
          ) : (
            'Scan my resume'
          )}
        </Button>
      </div>
    </div>
  )
}
