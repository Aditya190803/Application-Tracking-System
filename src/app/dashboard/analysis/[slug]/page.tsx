'use client'

import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { GenerationProgress } from '@/components/dashboard/GenerationProgress'
import { SideBySide } from '@/components/scan/SideBySide'
import { Verdict } from '@/components/scan/Verdict'
import { Button } from '@/components/ui/button'
import { AlertCircle, ArrowLeft, CheckCircle, Loader2 } from '@/components/ui/icons'
import { useGenerationFlow } from '@/hooks/useGenerationFlow'
import { useResumes } from '@/hooks/useResumes'
import { withHttpRetry } from '@/lib/client-retry'

interface AnalysisResult {
  matchScore: number
  overview: string
  strengths: string[]
  weaknesses: string[]
  recommendations: string[]
  skillsMatch: {
    matched: string[]
    missing: string[]
  }
}

interface HistoryItem {
  id: string
  type: string
  jobDescription?: string
  resumeName?: string
  companyName?: string
  jobTitle?: string
  result: string | AnalysisResult
  createdAt: string
}

interface PendingAnalysisRequest {
  resumeText: string
  jobDescription: string
  analysisType: 'match'
  resumeName?: string | null
  forceRegenerate?: boolean
  idempotencyKey?: string
}

interface GenerationMeta {
  cached: boolean
  source?: string
}

const LOADING_STEPS = [
  'Reading job description...',
  'Extracting resume keywords...',
  'Calculating match score...',
  'Analyzing strengths and weaknesses...',
  'Generating targeted recommendations...',
  'Finalizing results...',
]

export default function AnalysisSlugPage() {
  const { slug } = useParams<{ slug: string }>()
  const router = useRouter()
  const { resumes, isLoading: isLoadingResumes } = useResumes(100)
  const [isLoading, setIsLoading] = useState(true)
  const [retryMessage, setRetryMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [item, setItem] = useState<HistoryItem | null>(null)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [pendingRequest, setPendingRequest] = useState<PendingAnalysisRequest | null>(null)
  const [generationMeta, setGenerationMeta] = useState<GenerationMeta | null>(null)
  const hasStartedNewGenerationRef = useRef(false)
  const {
    isGenerating,
    loadingStep,
    estimatedSecondsRemaining,
    runGeneration,
    cancelGeneration,
  } = useGenerationFlow(LOADING_STEPS, { estimatedTotalSeconds: 18 })

  const generateAnalysis = useCallback(async (pending: PendingAnalysisRequest) => {
    try {
      setPendingRequest(pending)
      setError(null)
      setRetryMessage(null)
      setIsLoading(false)

      const response = await runGeneration((signal) => withHttpRetry(() => fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pending),
        signal,
      }), {
        maxAttempts: 2,
        initialDelayMs: 100,
        onRetry: ({ attempt, maxAttempts, waitMs }) => {
          setRetryMessage(`Transient issue. Retrying ${attempt + 1}/${maxAttempts} in ${Math.ceil(waitMs / 1000)}s...`)
        },
      }))

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.message || data.error || 'Failed to analyze resume')
      }

      const data = await response.json()
      const responseMeta = typeof data.cached === 'boolean'
        ? { cached: data.cached, source: data.source as string | undefined }
        : null
      setGenerationMeta(responseMeta)

      if (data.documentId) {
        if (responseMeta) {
          sessionStorage.setItem(`analysisGenerationMeta:${data.documentId}`, JSON.stringify(responseMeta))
        }
        sessionStorage.removeItem('pendingAnalysisGeneration')
        router.replace(`/dashboard/analysis/${data.documentId}`)
        return
      }

      setItem({
        id: 'new',
        type: 'analysis',
        resumeName: pending.resumeName ?? undefined,
        jobDescription: pending.jobDescription,
        result: data.result,
        createdAt: new Date().toISOString(),
      })
      setResult(data.result)
      sessionStorage.removeItem('pendingAnalysisGeneration')
    } catch (err) {
      if (err instanceof Error && err.message.includes('canceled')) {
        setError('Analysis canceled.')
        return
      }
      console.error('Error generating analysis:', err)
      setError(err instanceof Error ? err.message : 'Failed to analyze resume')
    } finally {
      setRetryMessage(null)
    }
  }, [router, runGeneration])

  useEffect(() => {
    if (!slug) {
      return
    }

    if (slug === 'new') {
      if (hasStartedNewGenerationRef.current) {
        return
      }
      hasStartedNewGenerationRef.current = true

      const pendingRaw = sessionStorage.getItem('pendingAnalysisGeneration')
      if (!pendingRaw) {
        setError('No pending analysis request found. Please start a new analysis.')
        setIsLoading(false)
        return
      }

      try {
        const pending = JSON.parse(pendingRaw) as PendingAnalysisRequest
        void generateAnalysis(pending)
      } catch {
        setError('Invalid pending analysis payload. Please start a new analysis.')
        setIsLoading(false)
      }
      return
    }

    async function fetchAnalysis() {
      try {
        const response = await fetch(`/api/history/${slug}?type=analysis`)
        if (!response.ok) {
          if (response.status === 404) {
            setError('Analysis not found')
            return
          }
          if (response.status === 403) {
            setError('You do not have permission to view this analysis')
            return
          }
          if (response.status === 401) {
            setError('Please sign in to view this analysis')
            return
          }
          throw new Error('Failed to fetch analysis')
        }

        const data = await response.json()
        if (!data.item || data.item.type !== 'analysis') {
          setError('Analysis not found')
          return
        }

        setItem(data.item)

        const generationMetaRaw = sessionStorage.getItem(`analysisGenerationMeta:${slug}`)
        if (generationMetaRaw) {
          try {
            setGenerationMeta(JSON.parse(generationMetaRaw) as GenerationMeta)
          } catch {
            setGenerationMeta(null)
          } finally {
            sessionStorage.removeItem(`analysisGenerationMeta:${slug}`)
          }
        } else {
          setGenerationMeta(null)
        }

        let parsedResult: AnalysisResult | null = null
        try {
          const res = typeof data.item.result === 'string' ? JSON.parse(data.item.result) : data.item.result
          if (res.matchScore !== undefined) {
            parsedResult = {
              matchScore: res.matchScore || 0,
              overview: res.overview || '',
              strengths: res.strengths || [],
              weaknesses: res.weaknesses || [],
              recommendations: res.recommendations || [],
              skillsMatch: res.skillsMatch || { matched: [], missing: [] },
            }
          }
        } catch (parseErr) {
          console.error('Failed to parse analysis result', parseErr)
          const scoreMatch = String(data.item.result).match(/(\d{1,3})%/)
          parsedResult = {
            matchScore: scoreMatch ? parseInt(scoreMatch[1], 10) : 0,
            overview: typeof data.item.result === 'string'
              ? data.item.result.substring(0, 300) + '...'
              : 'Analysis found but format unrecognized.',
            strengths: [],
            weaknesses: [],
            recommendations: [],
            skillsMatch: { matched: [], missing: [] },
          }
        }

        if (parsedResult) {
          setResult(parsedResult)
        }
      } catch (err) {
        console.error('Error fetching analysis:', err)
        setError('Failed to load analysis')
      } finally {
        setIsLoading(false)
      }
    }

    fetchAnalysis()
  }, [generateAnalysis, slug])

  const matchedSkills = useMemo(
    () => Array.from(new Set(result?.skillsMatch?.matched || [])).sort((a, b) => a.localeCompare(b)),
    [result]
  )
  const missingSkills = useMemo(
    () => Array.from(new Set(result?.skillsMatch?.missing || [])).sort((a, b) => a.localeCompare(b)),
    [result]
  )

  // A scan keeps the resume's name, not its text, so the text comes from the saved resume
  const resumeText =
    pendingRequest?.resumeText ?? resumes.find((resume) => resume.name === item?.resumeName)?.textContent ?? null

  const getScoreTone = (score: number) => {
    if (score >= 75) return 'Strong match.'
    if (score >= 55) return 'Close, with gaps to close.'
    return 'Several gaps to close before you apply.'
  }

  if (isLoading && !isGenerating) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-signal" />
          <p className="text-muted-foreground font-medium">Loading analysis...</p>
        </div>
      </div>
    )
  }

  if (isGenerating) {
    return (
      <div className="px-5 pb-20 pt-8 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col items-center justify-center py-32 space-y-8">
            <svg viewBox="0 0 220 96" aria-hidden="true" className="h-24 w-56">
              <path className="join fill-primary" d="M70 22C110 22 110 40 150 40V48C110 48 110 30 70 30Z" />
              <path className="join fill-primary [animation-delay:.3s]" d="M70 44C110 44 110 22 150 22V30C110 30 110 52 70 52Z" />
              <path className="join fill-warn [animation-delay:.6s]" d="M70 64C110 64 110 70 150 70V78C110 78 110 72 70 72Z" />
              <rect x="1" y="1" width="69" height="94" rx="5" className="fill-card stroke-border" />
              <rect x="150" y="1" width="69" height="94" rx="5" className="fill-card stroke-border" />
              <path d="M12 26h42M12 48h34M12 68h40M162 26h42M162 44h30M162 74h38" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-secondary" />
            </svg>

            <GenerationProgress
              title="Scanning your resume"
              steps={LOADING_STEPS}
              activeStep={loadingStep}
              estimatedSecondsRemaining={estimatedSecondsRemaining}
              queueLabel={loadingStep < 2 ? 'Queued for AI processing' : 'Processing in AI worker'}
              retryMessage={retryMessage}
            />

            <button
              type="button"
              onClick={cancelGeneration}
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 border border-border rounded-lg font-medium hover:bg-muted transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-missing-foreground" />
          <h2 className="text-xl font-semibold text-foreground">Error</h2>
          <p className="text-muted-foreground">{error}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            {pendingRequest && (
              <button
                type="button"
                onClick={() => void generateAnalysis(pendingRequest)}
                className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-lg font-medium hover:bg-muted transition-colors"
              >
                <Loader2 className="w-4 h-4" />
                Try again
              </button>
            )}
            {pendingRequest && (
              <button
                type="button"
                onClick={() => {
                  const shorter = {
                    ...pendingRequest,
                    jobDescription: pendingRequest.jobDescription.slice(0, 3000),
                    forceRegenerate: true,
                    idempotencyKey: crypto.randomUUID(),
                  }
                  void generateAnalysis(shorter)
                }}
                className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-lg font-medium hover:bg-muted transition-colors"
              >
                Try with a shorter posting
              </button>
            )}
            <Link
              href="/dashboard/upload"
              className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-lg font-medium hover:bg-muted transition-colors"
            >
              Upload the resume again
            </Link>
            <Link
              href="/dashboard/analysis"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Start again
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!result) {
    return null
  }

  const strengths = result.strengths || []
  const gaps = result.weaknesses || []

  return (
    <div className="mx-auto max-w-[81rem] px-5 pb-20 pt-8 sm:px-6 lg:px-12">
      <Link
        href="/dashboard/analysis"
        className="mb-4 inline-flex min-h-9 items-center gap-2 text-[15px] text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft />
        New scan
      </Link>

      <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="min-w-0">
          <h1 className="text-[clamp(1.75rem,3.5vw,2.375rem)] font-semibold leading-tight tracking-[-0.035em]">{item?.jobTitle || 'Scan result'}</h1>
          <p className="mt-1 text-[17px] text-muted-foreground">
            {[item?.companyName, item?.resumeName && `scanned with ${item.resumeName}`].filter(Boolean).join(', ')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button asChild variant="outline">
            <Link href="/dashboard/cover-letter">Write a cover letter</Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/resume-builder">Tailor my resume</Link>
          </Button>
        </div>
      </div>

      <div className="mb-4 lg:mb-6">
        <Verdict
          score={result.matchScore}
          note={`${matchedSkills.length} covered, ${missingSkills.length} missing. ${getScoreTone(result.matchScore)}`}
          changes={result.recommendations || []}
        >
          {generationMeta && (
            <p className="mt-3 text-sm text-muted-foreground">{generationMeta.cached ? 'Loaded from an earlier scan' : 'New scan'}</p>
          )}
        </Verdict>
      </div>

      {item?.jobDescription && !(isLoadingResumes && !resumeText) ? (
        <SideBySide
          posting={item.jobDescription}
          resume={resumeText}
          matched={matchedSkills}
          missing={missingSkills}
          postingLabel={item.companyName}
          resumeLabel={item.resumeName}
          scroll
          finder
        />
      ) : item?.jobDescription ? (
        <div role="status" className="flex h-[46rem] items-center justify-center gap-2 rounded-xl border border-border bg-card text-muted-foreground">
          <Loader2 className="animate-spin" />
          Loading the two pages…
        </div>
      ) : (
        <KeywordLists matched={matchedSkills} missing={missingSkills} />
      )}

      {result.overview && (
        <section className="mt-12 grid gap-3 border-t border-border pt-8 lg:grid-cols-[19rem_minmax(0,1fr)]">
          <h2 className="text-[22px] font-semibold tracking-[-0.02em]">Overview</h2>
          <p className="max-w-[44em] text-[17px] leading-relaxed">{result.overview}</p>
        </section>
      )}

      {[
        { title: 'Strengths', entries: strengths, icon: <CheckCircle className="mt-1 text-primary" /> },
        { title: 'Gaps', entries: gaps, icon: <AlertCircle className="mt-1 text-missing-foreground" /> },
      ].map(({ title, entries, icon }) =>
        entries.length > 0 ? (
          <section key={title} className="mt-8 grid gap-3 border-t border-border pt-8 lg:grid-cols-[19rem_minmax(0,1fr)]">
            <h2 className="text-[22px] font-semibold tracking-[-0.02em]">{title}</h2>
            <ul className="max-w-[44em] space-y-3 text-[17px] leading-relaxed">
              {entries.map((entry, index) => (
                <li key={index} className="flex gap-3">
                  {icon}
                  <span>{entry}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null
      )}
    </div>
  )
}

/** For older scans that were saved without the posting's text. */
function KeywordLists({ matched, missing }: { matched: string[]; missing: string[] }) {
  return (
    <section aria-label="Keywords" className="grid gap-6 rounded-xl border border-border bg-card p-6 lg:grid-cols-2">
      {[
        { title: 'Covered', keywords: matched, tone: 'kw-covered', empty: 'No matching keywords found.' },
        { title: 'Missing', keywords: missing, tone: 'kw-missing', empty: 'Nothing important is missing.' },
      ].map((group) => (
        <div key={group.title}>
          <h2 className="mb-2 font-semibold">{group.title}</h2>
          {group.keywords.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {group.keywords.map((keyword) => (
                <li key={keyword} className={`kw px-2 py-1 text-[15px] font-medium ${group.tone}`}>{keyword}</li>
              ))}
            </ul>
          ) : (
            <p className="text-[15px] text-muted-foreground">{group.empty}</p>
          )}
        </div>
      ))}
    </section>
  )
}
