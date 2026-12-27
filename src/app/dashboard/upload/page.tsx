'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'

import { ResumeList } from '@/components/dashboard/upload/ResumeList'
import { Button } from '@/components/ui/button'
import { CheckCircle, Cloud, FileText, Loader2, Trash2, Upload, X } from '@/components/ui/icons'
import { useResumes } from '@/hooks/useResumes'
import { formatApiErrorMessage } from '@/lib/api-client-error'

export default function UploadPage() {
  const [file, setFile] = useState<{ name: string; text: string; pages: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const { resumes: savedResumes, isLoading: isLoadingResumes, removeResume, setResumes } = useResumes(50)
  const hasResumeReady = Boolean(file) || savedResumes.length > 0

  useEffect(() => {
    if (success) {
      const timeout = setTimeout(() => setSuccess(null), 3000)
      return () => clearTimeout(timeout)
    }
  }, [success])

  const handleFile = useCallback(async (uploadedFile: File) => {
    setError(null)
    setSuccess(null)
    setIsLoading(true)

    try {
      if (!uploadedFile.name.toLowerCase().endsWith('.pdf')) {
        throw new Error('Please upload a PDF file')
      }

      if (uploadedFile.size > 20 * 1024 * 1024) {
        throw new Error('File size must be less than 20MB')
      }

      const formData = new FormData()
      formData.append('file', uploadedFile)

      const response = await fetch('/api/parse-pdf', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(formatApiErrorMessage(data, 'Failed to parse PDF'))
      }

      const data = await response.json()
      const parsedFile = {
        name: data.fileName,
        text: data.text,
        pages: data.pages,
      }
      setFile(parsedFile)

      // Store parsed result locally only in state
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload file')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const handleSaveToCloud = async () => {
    if (!file) return

    setIsSaving(true)
    setError(null)

    try {
      const response = await fetch('/api/resumes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: file.name,
          textContent: file.text,
          pageCount: file.pages,
        }),
      })

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}))
        throw new Error(formatApiErrorMessage(errorPayload, 'Failed to save resume'))
      }

      const data = await response.json()
      setResumes(prev => [data.resume, ...prev])
      setSuccess('Resume saved to cloud successfully!')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save resume')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteResume = async (resumeId: string) => {
    try {
      const response = await fetch(`/api/resumes?resumeId=${resumeId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload.message || payload.error || 'Failed to delete resume')
      }
      removeResume(resumeId)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete resume')
    }
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) handleFile(droppedFile)
  }, [handleFile])

  return (
    <div className="mx-auto max-w-[81rem] px-5 pb-20 pt-10 sm:px-6 lg:px-12">
      <div className="max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-[clamp(2rem,4vw,2.625rem)] font-semibold leading-tight tracking-[-0.035em] text-foreground mb-2">Your resumes</h1>
          <p className="text-[17px] leading-relaxed text-muted-foreground">
            Add a PDF resume. We keep its text so you can scan it against any job.
          </p>
        </div>

        {/* Upload Area */}
        {!file ? (
          <label
            htmlFor="file-input"
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={(e) => { e.preventDefault(); setIsDragging(false) }}
            className={`
              relative block cursor-pointer rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring sm:p-16
              ${isDragging
                ? 'border-signal bg-covered'
                : 'border-input bg-card hover:border-foreground'
              }
            `}
          >
            <input
              id="file-input"
              type="file"
              className="sr-only"
              accept=".pdf"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) handleFile(f)
              }}
              disabled={isLoading}
            />

            {isLoading ? (
              <div className="flex flex-col items-center">
                <Loader2 className="w-12 h-12 text-foreground animate-spin mb-4" />
                <p className="text-foreground font-semibold">Processing your resume...</p>
                <p className="text-muted-foreground text-sm font-medium mt-1">Extracting text and analyzing structure</p>
              </div>
            ) : (
              <>
                <div className="w-14 h-14 rounded-lg bg-secondary text-foreground flex items-center justify-center mx-auto mb-5">
                  <Upload className="w-8 h-8" />
                </div>
                <p className="text-xl font-semibold text-foreground mb-2">
                  Drop your resume here
                </p>
                <p className="text-muted-foreground font-medium mb-6">
                  or tap to choose a file
                </p>
                <div className="inline-flex items-center gap-2 text-muted-foreground text-sm">
                  <FileText className="w-4 h-4" />
                  PDF files up to 20MB
                </div>
              </>
            )}
          </label>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="w-12 h-12 shrink-0 rounded-lg bg-covered text-covered-foreground flex items-center justify-center">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{file.name}</p>
                    <p className="text-sm text-muted-foreground font-medium">{file.pages} page{file.pages !== 1 ? 's' : ''} • read</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleSaveToCloud}
                    disabled={isSaving}
                    size="sm"
                                      >
                    {isSaving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Cloud className="w-4 h-4" />
                    )}
                    Save resume
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setFile(null)}
                    aria-label="Remove this file"
                    className="text-muted-foreground hover:text-missing-foreground hover:bg-missing font-semibold"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {success && (
              <div role="status" className="p-4 rounded-lg bg-covered flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-covered-foreground" />
                <p className="text-covered-foreground font-semibold">{success}</p>
              </div>
            )}
          </div>
        )}

        {/* Error */}
        {error && (
          <div role="alert" className="mt-4 p-4 rounded-lg bg-missing flex items-center gap-3">
            <X className="w-5 h-5 text-missing-foreground" />
            <p className="text-missing-foreground font-semibold">{error}</p>
          </div>
        )}

        <ResumeList resumes={savedResumes} onDelete={handleDeleteResume} />

        {isLoadingResumes && (
          <div className="mt-8 flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        )}

        {!isLoadingResumes && savedResumes.length === 0 && (
          <div className="mt-8 rounded-lg bg-secondary p-4 text-[15px] text-muted-foreground">
            No saved resumes yet. Save one to reuse it for scans and cover letters.
          </div>
        )}

        {hasResumeReady && (
          <section className="mt-8 flex flex-wrap items-center justify-between gap-5 rounded-xl border border-border bg-card px-6 py-5">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold tracking-[-0.015em]">Your resume is ready to scan</h2>
              <p className="mt-0.5 text-[15px] text-muted-foreground">Paste a job posting to see how the two line up.</p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button asChild variant="outline">
                <Link href="/dashboard/cover-letter">Write a cover letter</Link>
              </Button>
              <Button asChild>
                <Link href="/dashboard/analysis">Start a scan</Link>
              </Button>
            </div>
          </section>
        )}

        <p className="mt-10 max-w-[40em] text-[15px] leading-relaxed text-muted-foreground">
          We read the text of your PDF to run scans and write letters. Saved resumes stay in your account until you delete them.
        </p>
      </div>
    </div>
  )
}
