'use client'

import { AlertCircle, ArrowLeft, CheckCircle, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

import { GenerationProgress } from '@/components/dashboard/GenerationProgress'
import { Button } from '@/components/ui/button'
import { useGenerationFlow } from '@/hooks/useGenerationFlow'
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

  const getScoreTone = (score: number) => {
    if (score >= 75) return 'Strong match.'
    if (score >= 55) return 'Close, with gaps to close.'
    return 'Several gaps to close before you apply.'
  }

  const matchedSkills = Array.from(new Set(result?.skillsMatch?.matched || [])).sort((a, b) => a.localeCompare(b))
  const missingSkills = Array.from(new Set(result?.skillsMatch?.missing || [])).sort((a, b) => a.localeCompare(b))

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
            <div className="relative h-20 w-28 overflow-hidden rounded-[12px] bg-card" aria-hidden="true">
              <div className="absolute inset-x-4 top-5 h-1.5 rounded-full bg-secondary" />
              <div className="absolute inset-x-4 top-9 h-1.5 w-2/3 rounded-full bg-secondary" />
              <div className="absolute inset-x-4 top-[52px] h-1.5 w-1/2 rounded-full bg-secondary" />
              <div className="absolute inset-x-0 h-[3px] animate-[scan-sweep_1.6s_ease-in-out_infinite_alternate] bg-signal" />
            </div>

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
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 border border-border rounded-full font-medium hover:bg-muted transition-colors"
            >
              Cancel Analysis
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
          <h2 className="text-xl font-bold text-foreground">Error</h2>
          <p className="text-muted-foreground">{error}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            {pendingRequest && (
              <button
                type="button"
                onClick={() => void generateAnalysis(pendingRequest)}
                className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-full font-medium hover:bg-muted transition-colors"
              >
                <Loader2 className="w-4 h-4" />
                Retry Generation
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
                className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-full font-medium hover:bg-muted transition-colors"
              >
                Try Shorter Description
              </button>
            )}
            <Link
              href="/dashboard/upload"
              className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-full font-medium hover:bg-muted transition-colors"
            >
              Upload the resume again
            </Link>
            <Link
              href="/dashboard/analysis"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-full font-medium hover:bg-primary/90 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Generator
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!result) {
    return null
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-6">
      <Link
        href="/dashboard/analysis"
        className="mb-6 inline-flex items-center gap-2 text-[15px] font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        New scan
      </Link>

      <div className="flex flex-wrap items-start gap-x-10 gap-y-8">
        {/* The answer */}
        <section className="min-w-0 flex-[1_1_320px] rounded-[18px] bg-card p-7 lg:sticky lg:top-6">
          <h1 className="sr-only">Scan result</h1>
          <div className="flex items-baseline gap-2">
            <span className="text-[88px] font-extrabold leading-none tracking-[-0.04em]">{result.matchScore}</span>
            <span className="text-xl text-muted-foreground">% match</span>
          </div>
          <div className="mb-2 mt-5 h-2.5 overflow-hidden rounded-full bg-secondary">
            <div className="h-full bg-signal" style={{ width: `${Math.max(0, Math.min(100, result.matchScore))}%` }} />
          </div>
          <p className="mb-5 text-[15px] text-muted-foreground">
            {matchedSkills.length} covered, {missingSkills.length} missing. {getScoreTone(result.matchScore)}
          </p>
          {(item?.jobTitle || item?.companyName) && (
            <p className="m-0 text-lg font-bold">
              {item?.jobTitle}
              {item?.jobTitle && item?.companyName ? ', ' : ''}
              <span className="font-normal text-muted-foreground">{item?.companyName}</span>
            </p>
          )}
          {item?.resumeName && <p className="m-0 mt-1 text-[15px] text-muted-foreground">Scanned with {item.resumeName}</p>}
          {generationMeta && (
            <p className="m-0 mt-4 text-sm text-muted-foreground">
              {generationMeta.cached ? 'Loaded from an earlier scan' : 'New scan'}
              {generationMeta.source ? ` (${generationMeta.source})` : ''}
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/dashboard/cover-letter">Write a cover letter</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard/resume-builder">Tailor my resume</Link>
            </Button>
          </div>
        </section>

        {/* The evidence */}
        <div className="min-w-0 flex-[1.6_1_460px] space-y-12">
          <section>
            <h2 className="mb-4 text-2xl font-extrabold tracking-[-0.02em]">Keywords</h2>
            <h3 className="mb-2 text-[15px] font-semibold">Covered in your resume</h3>
            <p className="m-0 mb-6 flex flex-wrap gap-2">
              {matchedSkills.length > 0 ? (
                matchedSkills.map((skill) => (
                  <span key={skill} className="kw kw-covered">{skill}</span>
                ))
              ) : (
                <span className="text-[15px] text-muted-foreground">No matching keywords found.</span>
              )}
            </p>
            <h3 className="mb-2 text-[15px] font-semibold">Missing from your resume</h3>
            <p className="m-0 flex flex-wrap gap-2">
              {missingSkills.length > 0 ? (
                missingSkills.map((skill) => (
                  <span key={skill} className="kw kw-missing">{skill}</span>
                ))
              ) : (
                <span className="text-[15px] text-muted-foreground">Nothing important is missing.</span>
              )}
            </p>
          </section>

          {(result.recommendations || []).length > 0 && (
            <section>
              <h2 className="mb-3 text-2xl font-extrabold tracking-[-0.02em]">What to change</h2>
              <ol className="m-0 list-decimal space-y-3 pl-6 text-[17px] leading-relaxed marker:font-semibold marker:text-muted-foreground">
                {(result.recommendations || []).map((entry, i) => (
                  <li key={i} className="pl-1">{entry}</li>
                ))}
              </ol>
            </section>
          )}

          {result.overview && (
            <section>
              <h2 className="mb-3 text-2xl font-extrabold tracking-[-0.02em]">Overview</h2>
              <p className="m-0 max-w-[42em] text-[17px] leading-relaxed">{result.overview}</p>
            </section>
          )}

          <section className="flex flex-wrap gap-x-10 gap-y-8">
            <div className="min-w-0 flex-[1_1_260px]">
              <h2 className="mb-3 text-xl font-bold">Strengths</h2>
              <ul className="m-0 list-none p-0 text-[16px] leading-relaxed">
                {(result.strengths || []).map((entry, i) => (
                  <li key={i} className="flex gap-3 border-b border-border py-2.5 last:border-b-0">
                    <CheckCircle className="mt-1 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
                    <span>{entry}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0 flex-[1_1_260px]">
              <h2 className="mb-3 text-xl font-bold">Gaps</h2>
              <ul className="m-0 list-none p-0 text-[16px] leading-relaxed">
                {(result.weaknesses || []).map((entry, i) => (
                  <li key={i} className="flex gap-3 border-b border-border py-2.5 last:border-b-0">
                    <AlertCircle className="mt-1 h-4 w-4 shrink-0 text-missing-foreground" aria-hidden="true" />
                    <span>{entry}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
