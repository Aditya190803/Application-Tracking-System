'use client'

import { useUser } from '@stackframe/stack'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

import { CoverLetterDraftRestoreBanner } from '@/components/dashboard/cover-letter/DraftRestoreBanner'
import { ResumeSelect } from '@/components/resume/ResumeSelect'
import { Button } from '@/components/ui/button'
import { AlertCircle, CheckCircle, Clock, Compass, Copy, Download, FileEdit, FileText, Loader2, RefreshCw, Sparkles } from '@/components/ui/icons'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/toast'
import {
  buildCoverLetterMarkdown,
  downloadCoverLetterTxt,
  exportCoverLetterDocx,
  exportCoverLetterPdf,
} from '@/lib/cover-letter-export'

type Tone = 'professional' | 'friendly' | 'enthusiastic'
type Length = 'concise' | 'standard' | 'detailed'
type HistoryType = 'analysis' | 'cover-letter'

interface SearchHistoryItem {
  id: string
  type: HistoryType
  analysisType?: string
  companyName?: string
  resumeName?: string
  jobTitle?: string
  jobDescription?: string
  createdAt: string
  result: string
}

type RecentAnalysis = SearchHistoryItem & { type: 'analysis' }
type RecentCoverLetter = SearchHistoryItem & { type: 'cover-letter' }
const COVER_LETTER_DRAFT_KEY = 'coverLetterDraft'

const TONE_OPTIONS: { value: Tone; label: string; description: string }[] = [
  { value: 'professional', label: 'Professional', description: 'Formal and business-like' },
  { value: 'friendly', label: 'Friendly', description: 'Warm and approachable' },
  { value: 'enthusiastic', label: 'Enthusiastic', description: 'Energetic and passionate' },
]

const LENGTH_OPTIONS: { value: Length; label: string; description: string }[] = [
  { value: 'concise', label: 'Concise', description: '~200 words' },
  { value: 'standard', label: 'Standard', description: '~350 words' },
  { value: 'detailed', label: 'Detailed', description: '~500 words' },
]

export default function CoverLetterPage() {
  const { addToast } = useToast()
  const [draft] = useState(() => {
    if (typeof window === 'undefined') {
      return null
    }

    const draftRaw = localStorage.getItem(COVER_LETTER_DRAFT_KEY)
    if (!draftRaw) {
      return null
    }

    try {
      return JSON.parse(draftRaw) as {
        jobDescription?: string
        companyName?: string
        jobTitle?: string
        tone?: Tone
        length?: Length
      }
    } catch {
      localStorage.removeItem(COVER_LETTER_DRAFT_KEY)
      return null
    }
  })
  const [jobDescription, setJobDescription] = useState(draft?.jobDescription ?? '')
  const [companyName, setCompanyName] = useState(draft?.companyName ?? '')
  const [jobTitle, setJobTitle] = useState(draft?.jobTitle ?? '')
  const [tone, setTone] = useState<Tone>(draft?.tone ?? 'professional')
  const [length, setLength] = useState<Length>(draft?.length ?? 'standard')
  const [resumeText, setResumeText] = useState<string | null>(null)
  const [resumeName, setResumeName] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [coverLetter, setCoverLetter] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [showDraftRestoreHint, setShowDraftRestoreHint] = useState(Boolean(draft))
  const [draftStatus, setDraftStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [serverDraft, setServerDraft] = useState<{
    jobDescription?: string
    companyName?: string
    jobTitle?: string
    tone?: Tone
    length?: Length
  } | null>(null)

  const router = useRouter()
  const user = useUser()
  const [isInitializing, setIsInitializing] = useState(true)
  const [recentAnalyses, setRecentAnalyses] = useState<RecentAnalysis[]>([])
  const [recentCoverLetters, setRecentCoverLetters] = useState<RecentCoverLetter[]>([])

  useEffect(() => {
    const timeout = setTimeout(() => {
      const draftPayload = {
        jobDescription,
        companyName,
        jobTitle,
        tone,
        length,
      }
      localStorage.setItem(COVER_LETTER_DRAFT_KEY, JSON.stringify(draftPayload))
      void fetch('/api/drafts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'cover-letter',
          draft: draftPayload,
        }),
      })
      setDraftStatus('saved')
    }, 300)

    return () => clearTimeout(timeout)
  }, [jobDescription, companyName, jobTitle, tone, length])

  useEffect(() => {
    if (draft) {
      return
    }

    let isMounted = true
    const loadServerDraft = async () => {
      try {
        const response = await fetch('/api/drafts?kind=cover-letter')
        if (!response.ok) {
          return
        }

        const data = await response.json()
        const remote = data?.draft as {
          jobDescription?: string
          companyName?: string
          jobTitle?: string
          tone?: Tone
          length?: Length
        } | null

        if (!isMounted || !remote || !remote.jobDescription) {
          return
        }

        setServerDraft(remote)
        setShowDraftRestoreHint(true)
      } catch {
        // noop
      }
    }

    void loadServerDraft()
    return () => {
      isMounted = false
    }
  }, [draft])

  useEffect(() => {
    async function loadInitialData() {
      if (user?.id) {
        try {
          const res = await fetch('/api/search-history?limit=10')
          if (res.ok) {
            const data = await res.json()
            const allHistory: SearchHistoryItem[] = Array.isArray(data.history) ? data.history : []

            const analyses = allHistory
              .filter((h): h is RecentAnalysis => h.type === 'analysis')
              .slice(0, 3)
            setRecentAnalyses(analyses)

            const coverLettersHist = allHistory
              .filter((h): h is RecentCoverLetter => h.type === 'cover-letter')
              .slice(0, 3)
            setRecentCoverLetters(coverLettersHist)
          }
        } catch (e) {
          console.error('Failed to load recent analyses', e)
        }
      }

      setIsInitializing(false)
    }

    if (user?.id) {
      loadInitialData()
    } else {
      const timeout = setTimeout(() => setIsInitializing(false), 2000)
      return () => clearTimeout(timeout)
    }
  }, [user?.id])

  const applyAnalysisData = (analysis: RecentAnalysis) => {
    if (analysis.jobDescription) setJobDescription(analysis.jobDescription)
    if (analysis.jobTitle) setJobTitle(analysis.jobTitle)
    if (analysis.companyName) setCompanyName(analysis.companyName)
    addToast('Job details loaded from history!', 'success')
  }

  const loadPastCoverLetter = (coverLetterHist: RecentCoverLetter) => {
    if (coverLetterHist.companyName) setCompanyName(coverLetterHist.companyName)
    if (coverLetterHist.jobDescription) setJobDescription(coverLetterHist.jobDescription)
    if (coverLetterHist.result) setCoverLetter(coverLetterHist.result)
    addToast('Cover letter loaded!', 'success')
  }

  const handleResumeSelect = useCallback((text: string, name: string) => {
    setResumeText(text)
    setResumeName(name)
  }, [])

  const restoreDraft = () => {
    const draftRaw = localStorage.getItem(COVER_LETTER_DRAFT_KEY)
    if (draftRaw) {
      try {
        const parsed = JSON.parse(draftRaw) as {
          jobDescription?: string
          companyName?: string
          jobTitle?: string
          tone?: Tone
          length?: Length
        }
        if (parsed.jobDescription) setJobDescription(parsed.jobDescription)
        if (parsed.companyName) setCompanyName(parsed.companyName)
        if (parsed.jobTitle) setJobTitle(parsed.jobTitle)
        if (parsed.tone) setTone(parsed.tone)
        if (parsed.length) setLength(parsed.length)
        setShowDraftRestoreHint(false)
        return
      } catch {
        localStorage.removeItem(COVER_LETTER_DRAFT_KEY)
      }
    }

    if (serverDraft) {
      if (serverDraft.jobDescription) setJobDescription(serverDraft.jobDescription)
      if (serverDraft.companyName) setCompanyName(serverDraft.companyName)
      if (serverDraft.jobTitle) setJobTitle(serverDraft.jobTitle)
      if (serverDraft.tone) setTone(serverDraft.tone)
      if (serverDraft.length) setLength(serverDraft.length)
      setShowDraftRestoreHint(false)
    }
  }

  const handleGenerate = async () => {
    if (!jobDescription.trim()) {
      setError('Please enter a job description')
      return
    }
    if (!resumeText) {
      setError('Please upload a resume first')
      return
    }

    setError(null)
    setIsGenerating(true)
    setCoverLetter(null)

    const payload = {
      resumeText,
      jobDescription: jobDescription.trim(),
      companyName: companyName.trim() || undefined,
      jobTitle: jobTitle.trim() || undefined,
      tone,
      length,
      resumeName: resumeName || undefined,
      idempotencyKey: crypto.randomUUID(),
    }

    sessionStorage.setItem('pendingCoverLetterGeneration', JSON.stringify(payload))
    void fetch('/api/drafts?kind=cover-letter', { method: 'DELETE' })
    router.push('/dashboard/cover-letter/new')
  }

  const handleCopy = async () => {
    if (!coverLetter) return
    await navigator.clipboard.writeText(coverLetter)
    setCopied(true)
    addToast('Copied to clipboard!', 'success')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    if (!coverLetter) return
    downloadCoverLetterTxt(coverLetter, companyName)
    addToast('Cover letter downloaded!', 'success')
  }

  const handleCopyMarkdown = async () => {
    if (!coverLetter) return
    const markdown = buildCoverLetterMarkdown(coverLetter, companyName, jobTitle)
    await navigator.clipboard.writeText(markdown)
    addToast('Markdown copied to clipboard!', 'success')
  }

  const handleExportPdf = async () => {
    if (!coverLetter) return
    await exportCoverLetterPdf(coverLetter, companyName)
    addToast('PDF exported!', 'success')
  }

  const handleExportDocx = async () => {
    if (!coverLetter) return
    await exportCoverLetterDocx(coverLetter, companyName)
    addToast('DOCX exported!', 'success')
  }

  return (
    <div className="mx-auto max-w-[81rem] px-5 pb-20 pt-10 sm:px-6 lg:px-12">
      <div className="space-y-8">
        <section>
          
          <h1 className="text-[clamp(2rem,4vw,2.625rem)] font-semibold leading-tight tracking-[-0.035em] text-foreground">Write a cover letter</h1>
          <p className="mt-2 max-w-[38em] text-[17px] leading-relaxed text-muted-foreground">
            Pick a resume, paste the job, and choose a tone and length. You can edit, copy or download the letter after.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/how-it-works" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-[15px] font-semibold text-foreground hover:border-foreground">
              <Compass className="h-4 w-4" />
              How it works
            </Link>
            <Link href="/dashboard/history" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-[15px] font-semibold text-foreground hover:border-foreground">
              <Clock className="h-4 w-4" />
              Review history
            </Link>
          </div>
        </section>

        {showDraftRestoreHint && <CoverLetterDraftRestoreBanner onRestore={restoreDraft} />}

        {isInitializing ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="mb-4 h-8 w-8 animate-spin text-muted-foreground" />
            <p className="font-medium text-muted-foreground">Loading cover letter...</p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-5">
            <section className="min-w-0 space-y-6 lg:col-span-3">
              <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-foreground">
                    <FileText className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-semibold text-foreground">Job details</h2>
                </div>

                {recentAnalyses.length > 0 && !coverLetter && (
                  <div className="mb-6">
                    <p className="mb-2 flex items-center text-[15px] font-semibold text-foreground">
                      <Clock className="mr-1.5 h-3.5 w-3.5" /> Recent scans
                    </p>
                    <div className="flex flex-col gap-2">
                      {recentAnalyses.map((analysis) => (
                        <button
                          key={analysis.id}
                          onClick={() => applyAnalysisData(analysis)}
                          className="group flex items-center justify-between rounded-lg border border-border bg-background px-4 py-3 text-left transition-colors hover:border-foreground"
                        >
                          <div className="min-w-0 flex-1 pr-4">
                            <span className="block truncate text-sm font-semibold text-foreground">
                              {analysis.jobTitle && analysis.companyName ? `${analysis.jobTitle} at ${analysis.companyName}` : analysis.jobTitle ? analysis.jobTitle : (analysis.resumeName ? `Scan of ${analysis.resumeName}` : 'Resume scan')}
                            </span>
                            <span className="truncate text-xs font-medium text-muted-foreground">
                              {new Date(analysis.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center whitespace-nowrap text-sm font-semibold text-covered-foreground">
                            Use these details
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {recentCoverLetters.length > 0 && !coverLetter && (
                  <div className="mb-6">
                    <p className="mb-2 flex items-center text-[15px] font-semibold text-foreground">
                      <FileEdit className="mr-1.5 h-3.5 w-3.5" /> Recent cover letters
                    </p>
                    <div className="flex flex-col gap-2">
                      {recentCoverLetters.map((cl) => (
                        <button
                          key={cl.id}
                          onClick={() => loadPastCoverLetter(cl)}
                          className="group flex items-center justify-between rounded-lg border border-border bg-background px-4 py-3 text-left transition-colors hover:border-foreground"
                        >
                          <div className="min-w-0 flex-1 pr-4">
                            <span className="block truncate text-sm font-semibold text-foreground">
                              {cl.companyName ? `Cover Letter - ${cl.companyName}` : (cl.resumeName ? `Cover Letter - ${cl.resumeName}` : 'Cover Letter')}
                            </span>
                            <span className="truncate text-xs font-medium text-muted-foreground">
                              {new Date(cl.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center whitespace-nowrap text-sm font-semibold text-covered-foreground">
                            Open
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mb-6 grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-[15px] font-semibold text-foreground">Company name</label>
                    <Input
                      aria-label="Company name"
                      value={companyName}
                      onChange={(e) => {
                        setDraftStatus('saving')
                        setCompanyName(e.target.value)
                      }}
                      placeholder="e.g., Google"
                      
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[15px] font-semibold text-foreground">Job title</label>
                    <Input
                      aria-label="Job title"
                      value={jobTitle}
                      onChange={(e) => {
                        setDraftStatus('saving')
                        setJobTitle(e.target.value)
                      }}
                      placeholder="e.g., Software Engineer"
                      
                    />
                  </div>
                </div>

                <div className="mb-6 space-y-2">
                  <label className="text-[15px] font-semibold text-foreground">Job description</label>
                  <Textarea
                    aria-label="Job description"
                    value={jobDescription}
                    onChange={(e) => {
                      setDraftStatus('saving')
                      setJobDescription(e.target.value)
                    }}
                    placeholder="Paste the job description here..."
                    className="min-h-[280px] resize-y leading-relaxed"
                  />
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-sm text-muted-foreground">
                    {jobDescription.length.toLocaleString()} characters. {draftStatus === 'saving' ? 'Saving draft…' : draftStatus === 'saved' ? 'Draft saved.' : ''}
                  </span>
                  <Button
                    type="button"
                    onClick={handleGenerate}
                    disabled={isGenerating || !jobDescription.trim() || !resumeText}
                    size="lg"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Writing…
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Generate cover letter
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {error && (
                <div className="flex flex-col gap-3 rounded-xl bg-missing p-4">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="h-5 w-5 text-missing-foreground" />
                    <p className="font-semibold text-missing-foreground">{error}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                     
                      onClick={() => setJobDescription((prev) => prev.slice(0, 3000))}
                    >
                      Shorten the job description
                    </Button>
                    <Link href="/dashboard/analysis">
                      <Button variant="outline">Use your last scan</Button>
                    </Link>
                    <Link href="/dashboard/upload">
                      <Button variant="outline">Upload the resume again</Button>
                    </Link>
                  </div>
                </div>
              )}
            </section>

            <aside className="space-y-6 lg:col-span-2 lg:sticky lg:top-6 lg:self-start">
              <section className="relative z-30 rounded-xl border border-border bg-card p-6 sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${resumeText ? 'bg-secondary text-foreground' : 'bg-muted text-muted-foreground'}`}>
                    {resumeText ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : (
                      <AlertCircle className="h-5 w-5" />
                    )}
                  </div>
                  <h2 className="text-lg font-semibold text-foreground">
                    {resumeText ? 'Resume selected' : 'Select resume'}
                  </h2>
                </div>
                <ResumeSelect
                  onSelect={handleResumeSelect}
                  selectedName={resumeName ?? undefined}
                />
              </section>

              <section className="relative z-10 rounded-xl border border-border bg-card p-6 sm:p-8">
                <h2 className="mb-6 text-lg font-semibold text-foreground">Preferences</h2>

                <div className="space-y-6">
                  <div>
                    <label className="mb-2 block text-[15px] font-semibold text-foreground">Tone</label>
                    <div className="grid grid-cols-1 gap-2">
                      {TONE_OPTIONS.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            setDraftStatus('saving')
                            setTone(option.value)
                          }}
                          className={`rounded-lg border px-4 py-3 text-left text-sm font-semibold transition-all ${tone === option.value
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-card text-foreground hover:border-foreground'
                            }`}
                        >
                          {option.label}
                          <span className={`mt-0.5 block text-xs font-medium opacity-75 ${tone === option.value ? 'text-primary-foreground' : 'text-muted-foreground'}`}>
                            {option.description}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-[15px] font-semibold text-foreground">Length</label>
                    <div className="grid grid-cols-1 gap-2">
                      {LENGTH_OPTIONS.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            setDraftStatus('saving')
                            setLength(option.value)
                          }}
                          className={`rounded-lg border px-4 py-3 text-left text-sm font-semibold transition-all ${length === option.value
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-card text-foreground hover:border-foreground'
                            }`}
                        >
                          {option.label}
                          <span className={`mt-0.5 block text-xs font-medium opacity-75 ${length === option.value ? 'text-primary-foreground' : 'text-muted-foreground'}`}>
                            {option.description}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </aside>
          </div>
        )}

        {coverLetter && (
          <section className="rounded-xl border border-border bg-card p-6 sm:p-10">
            <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary text-foreground">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Your cover letter</h2>
                  <p className="text-[15px] text-muted-foreground">Written for this job from your resume. Read it through before you send it.</p>
                  <Link href="/dashboard/history" className="mt-2 inline-flex text-[15px] font-semibold underline underline-offset-4 hover:text-covered-foreground">
                    See it in History
                  </Link>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="outline"
                  onClick={handleCopy}
                 
                >
                  {copied ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-foreground" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy text
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleDownload}
                 
                >
                  <Download className="h-4 w-4" />
                  Download .txt
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCopyMarkdown}
                 
                >
                  <Copy className="h-4 w-4" />
                  Copy as Markdown
                </Button>
                <Button
                  variant="outline"
                  onClick={handleExportPdf}
                 
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </Button>
                <Button
                  variant="outline"
                  onClick={handleExportDocx}
                 
                >
                  <Download className="h-4 w-4" />
                  Download .docx
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setCoverLetter(null)
                    router.replace('/dashboard/cover-letter')
                  }}
                  disabled={isGenerating}
                 
                >
                  <RefreshCw className="h-4 w-4" />
                  New letter
                </Button>
              </div>
            </div>

            <div className="min-h-[400px] rounded-xl border border-border bg-background p-6 sm:p-10">
              <pre className="max-w-[42em] whitespace-pre-wrap font-sans text-[17px] leading-[1.7] text-foreground">
                {coverLetter}
              </pre>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
