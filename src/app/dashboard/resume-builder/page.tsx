'use client'

import { useUser } from '@stackframe/stack'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { ResumeSelect } from '@/components/resume/ResumeSelect'
import { Button } from '@/components/ui/button'
import { AlertCircle, Clock } from '@/components/ui/icons'
import { Textarea } from '@/components/ui/textarea'
import { useResumes } from '@/hooks/useResumes'

type HistoryType = 'analysis' | 'cover-letter'
type InputMode = 'manual' | 'analysis'

const RESUME_BUILDER_DRAFT_KEY = 'resumeBuilderFlowDraftV1'

interface SearchHistoryItem {
  id: string
  type: HistoryType
  analysisType?: string
  companyName?: string
  resumeName?: string
  jobTitle?: string
  jobDescription?: string
  createdAt: string
}

type RecentAnalysis = SearchHistoryItem & { type: 'analysis' }

type ResumeBuilderSourceDraft =
  | {
      kind: 'manual'
      resumeText: string
      resumeName: string
      jobDescription: string
    }
  | {
      kind: 'analysis'
      analysisId: string
      resumeName: string
      jobDescription: string
      jobTitle?: string
      companyName?: string
    }

interface ResumeBuilderDraft {
  source: ResumeBuilderSourceDraft
  template?: {
    templateId: 'jake-classic' | 'deedy-modern' | 'sb2nov-ats' | 'custom'
    customTemplateName?: string
    customTemplateLatex?: string
  }
}

function readDraft(): ResumeBuilderDraft | null {
  if (typeof window === 'undefined') {
    return null
  }

  const raw = window.sessionStorage.getItem(RESUME_BUILDER_DRAFT_KEY)
  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as ResumeBuilderDraft
  } catch {
    window.sessionStorage.removeItem(RESUME_BUILDER_DRAFT_KEY)
    return null
  }
}

function writeDraft(draft: ResumeBuilderDraft) {
  if (typeof window === 'undefined') {
    return
  }
  window.sessionStorage.setItem(RESUME_BUILDER_DRAFT_KEY, JSON.stringify(draft))
}

export default function ResumeBuilderStep1Page() {
  const user = useUser()
  const router = useRouter()
  const { resumes, isLoading: resumesLoading } = useResumes(100)

  const [inputMode, setInputMode] = useState<InputMode>('manual')
  const [jobDescription, setJobDescription] = useState('')
  const [resumeText, setResumeText] = useState<string | null>(null)
  const [resumeName, setResumeName] = useState<string | null>(null)

  const [isInitializing, setIsInitializing] = useState(true)
  const [recentAnalyses, setRecentAnalyses] = useState<RecentAnalysis[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const existing = readDraft()
    if (existing?.source?.kind === 'manual') {
      setInputMode('manual')
      setResumeName(existing.source.resumeName)
      setResumeText(existing.source.resumeText)
      setJobDescription(existing.source.jobDescription)
    }
  }, [])

  useEffect(() => {
    async function loadRecentAnalyses() {
      if (!user?.id) {
        setIsInitializing(false)
        return
      }

      try {
        const response = await fetch('/api/search-history?limit=20')
        if (!response.ok) {
          return
        }

        const data = await response.json()
        const allHistory: SearchHistoryItem[] = Array.isArray(data.history) ? data.history : []
        const analyses = allHistory
          .filter((item): item is RecentAnalysis => item.type === 'analysis' && item.analysisType === 'match')
          .slice(0, 8)

        setRecentAnalyses(analyses)
      } catch (loadError) {
        console.error('Failed to load recent analyses', loadError)
      } finally {
        setIsInitializing(false)
      }
    }

    void loadRecentAnalyses()
  }, [user?.id])

  const handleContinueManual = () => {
    if (!resumeText || !resumeName) {
      setError('Please select a resume first')
      return
    }

    if (!jobDescription.trim()) {
      setError('Please enter a job description')
      return
    }

    writeDraft({
      source: {
        kind: 'manual',
        resumeText,
        resumeName,
        jobDescription: jobDescription.trim(),
      },
    })

    setError(null)
    router.push('/dashboard/resume-builder/step-2')
  }

  const handleUseAnalysis = (analysis: RecentAnalysis) => {
    if (!analysis.jobDescription || !analysis.resumeName) {
      setError('This analysis is missing source resume or job description')
      return
    }

    const matchedResume = resumes.find((item) => item.name === analysis.resumeName)
    if (!matchedResume) {
      setError(`Source resume "${analysis.resumeName}" is not available in your saved resumes`) 
      return
    }

    writeDraft({
      source: {
        kind: 'analysis',
        analysisId: analysis.id,
        resumeName: analysis.resumeName,
        jobDescription: analysis.jobDescription,
        jobTitle: analysis.jobTitle,
        companyName: analysis.companyName,
      },
    })

    setError(null)
    router.push('/dashboard/resume-builder/step-2')
  }

  return (
    <div className="mx-auto max-w-[81rem] px-5 pb-20 pt-10 sm:px-6 lg:px-12">
      <div className="space-y-8">
        <section>
          <p className="mb-3 text-[15px] font-semibold text-muted-foreground">Step 1 of 3</p>
          <h1 className="text-[clamp(2rem,4vw,2.625rem)] font-semibold leading-tight tracking-[-0.035em] text-foreground">Tailor a resume to one job</h1>
          <p className="mt-2 max-w-[38em] text-[17px] leading-relaxed text-muted-foreground">
            Pick a resume and paste a job posting, or reuse both from a past scan.
          </p>
        </section>

        <div className="grid gap-6 lg:grid-cols-5">
          <section className="rounded-xl border border-border bg-card p-6 lg:col-span-3 sm:p-8">
            <div className="mb-4 flex flex-wrap gap-1 rounded-lg border border-border bg-card p-1">
              <button
                type="button"
                onClick={() => setInputMode('manual')}
                className={`flex-1 rounded-lg px-4 py-2.5 text-[15px] font-semibold ${inputMode === 'manual' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
              >
                Pick resume and job
              </button>
              <button
                type="button"
                onClick={() => setInputMode('analysis')}
                className={`flex-1 rounded-lg px-4 py-2.5 text-[15px] font-semibold ${inputMode === 'analysis' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
              >
                Use a past scan
              </button>
            </div>

            {inputMode === 'manual' ? (
              <div className="space-y-5">
                <div className="space-y-2">
                  <h2 className="text-base font-semibold text-foreground">Current resume</h2>
                  <ResumeSelect
                    onSelect={(text, name) => {
                      setResumeText(text)
                      setResumeName(name)
                    }}
                    selectedName={resumeName ?? undefined}
                  />
                </div>

                <div className="space-y-2">
                  <h2 className="text-base font-semibold text-foreground">Job description</h2>
                  <Textarea
                    value={jobDescription}
                    onChange={(event) => setJobDescription(event.target.value)}
                    placeholder="Paste the whole job posting here"
                    className="min-h-[280px] resize-y leading-relaxed"
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="button" size="lg" onClick={handleContinueManual}>
                    Continue to templates
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {isInitializing || resumesLoading ? (
                  <p className="text-sm text-muted-foreground">Loading your scans…</p>
                ) : recentAnalyses.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No recent scans found. Run a new scan, or pick a resume and job instead.</p>
                ) : (
                  recentAnalyses.map((analysis) => {
                    const resumeExists = resumes.some((item) => item.name === analysis.resumeName)
                    return (
                      <div key={analysis.id} className="rounded-lg border border-border bg-background p-4">
                        <p className="text-sm font-semibold text-foreground">{analysis.jobTitle || 'Saved scan'}</p>
                        <p className="text-xs text-muted-foreground">Resume: {analysis.resumeName || 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground">
                          {analysis.companyName || 'Unknown company'} • {new Date(analysis.createdAt).toLocaleDateString('en-US')}
                        </p>
                        <p className={`mt-2 text-xs font-semibold ${resumeExists ? 'text-covered-foreground' : 'text-missing-foreground'}`}>
                          {resumeExists ? 'Ready to use' : 'The resume used for this scan is no longer saved'}
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="mt-3"
                          onClick={() => handleUseAnalysis(analysis)}
                          disabled={!resumeExists}
                        >
                          Use this scan
                        </Button>
                      </div>
                    )
                  })
                )}
              </div>
            )}

            {error && (
              <div role="alert" className="mt-5 rounded-xl bg-missing p-4">
                <div className="flex items-center gap-2 text-missing-foreground">
                  <AlertCircle className="h-4 w-4" />
                  <p className="font-medium">{error}</p>
                </div>
              </div>
            )}
          </section>

          <aside className="space-y-5 lg:col-span-2 lg:sticky lg:top-6 lg:self-start">
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg font-semibold text-foreground">Three steps</h2>
              <ol className="mt-3 list-none space-y-0 p-0 text-[15px]">
                <li aria-current="step" className="flex gap-3 border-b border-border py-2.5 font-semibold text-foreground"><span className="kw kw-covered px-2 text-xs">1</span>Choose a resume and job</li>
                <li className="flex gap-3 border-b border-border py-2.5 text-muted-foreground"><span className="kw bg-secondary px-2 text-xs">2</span>Pick a template or upload .tex</li>
                <li className="flex gap-3 py-2.5 text-muted-foreground"><span className="kw bg-secondary px-2 text-xs">3</span>Build and edit</li>
              </ol>
            </section>

            <section className="rounded-xl border border-border bg-card p-6">
              <div className="mb-3 flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-lg font-semibold text-foreground">Tips</h2>
              </div>
              <ul className="space-y-2 text-[15px] leading-relaxed text-muted-foreground">
                <li>Paste the full job description for better keyword matches.</li>
                <li>If you reuse a scan, its resume and job description are used as they were.</li>
                <li>You can edit LaTeX and save multiple versions later.</li>
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}
