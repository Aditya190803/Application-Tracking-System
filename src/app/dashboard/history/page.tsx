'use client'

import { ChevronDown, ChevronUp, FileEdit, FileText, Inbox, Loader2, Target } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import { HistoryFilterTabs } from '@/components/dashboard/history/HistoryFilterTabs'
import { Button } from '@/components/ui/button'
import { useHistory } from '@/hooks/useHistory'
import type { HistoryAnalysisItem, HistoryItem, HistoryType } from '@/types/domain'

export default function HistoryPage() {
  const { isLoading, isLoadingMore, error, hasMore, loadMore, filterItems, refresh } = useHistory(20)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | HistoryType>('all')

  const filteredHistory = filterItems(filter)

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    })
  }

  const getAnalysisLabel = (analysisType: string) => {
    switch (analysisType) {
      case 'match':
        return 'Match scan'
      case 'ats':
        return 'ATS check'
      case 'skills':
        return 'Skills scan'
      default:
        return analysisType.charAt(0).toUpperCase() + analysisType.slice(1)
    }
  }

  const parseScoreFromResult = (result: string): number | null => {
    try {
      const parsed = JSON.parse(result)
      if (parsed.matchScore) return parsed.matchScore
    } catch {
      const match = result.match(/(\d+)%/)
      if (match) return parseInt(match[1])
    }
    return null
  }

  const getPreview = (result: string): string => {
    if (result.trim().startsWith('\\documentclass')) {
      return 'Generated LaTeX resume source'
    }

    try {
      const parsed = JSON.parse(result)
      if (parsed.overview) return parsed.overview
      if (typeof parsed === 'string') return parsed.substring(0, 200)
    } catch {
      // no-op
    }
    return result.substring(0, 200)
  }

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }

  const getDestinationHref = (item: HistoryItem): string => {
    if (item.type === 'analysis') {
      return `/dashboard/analysis/${item.id}`
    }

    if (item.type === 'cover-letter') {
      return `/dashboard/cover-letter/${item.id}`
    }

    return item.builderSlug ? `/dashboard/resume-builder/${item.builderSlug}` : '/dashboard/resume-builder'
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-transparent p-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          <p className="text-muted-foreground font-medium">Loading history...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="px-5 pb-20 pt-8 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-[clamp(2rem,4vw,2.75rem)] font-extrabold leading-tight tracking-[-0.02em] text-foreground">History</h1>
          <p className="mt-2 text-[17px] text-muted-foreground">Every scan, cover letter and tailored resume you&apos;ve made.</p>
        </div>

        <HistoryFilterTabs filter={filter} onChange={setFilter} />

        {error && (
          <div role="alert" className="mb-6 p-4 rounded-[12px] bg-missing">
            <p className="text-sm font-semibold text-missing-foreground">History didn&apos;t load: {error}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button variant="outline" onClick={() => void refresh()}>
                Retry
              </Button>
              <Link href="/dashboard/upload">
                <Button variant="outline">Upload the resume again</Button>
              </Link>
            </div>
          </div>
        )}

        {filteredHistory.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-14 h-14 rounded-[12px] bg-secondary flex items-center justify-center mx-auto mb-5">
              <Inbox className="w-6 h-6 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">No history yet</h2>
            <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
              {filter === 'analysis'
                ? 'Your scans will show up here.'
                : filter === 'cover-letter'
                  ? 'Your cover letters will show up here.'
                  : filter === 'resume'
                    ? 'Your tailored resumes will show up here.'
                    : 'Scan your resume against a job to get started.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/dashboard/analysis">
                <Button>Start a scan</Button>
              </Link>
              <Link href="/dashboard/cover-letter">
                <Button variant="outline">Write a cover letter</Button>
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-hidden rounded-[14px] bg-card">
              {filteredHistory.map((item) => {
                const isExpanded = expandedId === item.id
                const score = item.type === 'analysis' ? parseScoreFromResult(item.result) : null

                return (
                  <div
                    key={item.id}
                    className="border-b border-border last:border-b-0"
                  >
                    <button onClick={() => toggleExpand(item.id)} aria-expanded={isExpanded} className="w-full flex items-center gap-4 p-4 text-left hover:bg-background focus-visible:outline-offset-[-2px] sm:p-5">
                      <div
                        className={`w-10 h-10 rounded-[12px] flex items-center justify-center flex-shrink-0 ${
                          'bg-secondary text-foreground'
                        }`}
                      >
                        {item.type === 'analysis' ? <Target className="w-5 h-5" /> : item.type === 'resume' ? <FileText className="w-5 h-5" /> : <FileEdit className="w-5 h-5" />}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span
                            className="text-sm font-semibold text-muted-foreground"
                          >
                            {item.type === 'analysis' ? getAnalysisLabel((item as HistoryAnalysisItem).analysisType) : item.type === 'resume' ? 'Resume' : 'Cover letter'}
                          </span>

                          {score !== null && (
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-[4px] text-sm font-bold ${
                                score >= 80
                                  ? 'bg-covered text-covered-foreground'
                                  : 'bg-missing text-missing-foreground'
                              }`}
                            >
                              {score}% match
                            </span>
                          )}
                        </div>

                        <p className="text-[16px] font-bold text-foreground truncate">
                          {item.type === 'analysis'
                            ? item.jobTitle && item.companyName
                              ? `${item.jobTitle}, ${item.companyName}`
                              : item.jobTitle
                                ? item.jobTitle
                                : item.resumeName
                                  ? `Scan of ${item.resumeName}`
                                  : 'Resume scan'
                            : item.type === 'resume'
                              ? item.jobTitle && item.companyName
                                ? `${item.jobTitle}, ${item.companyName}`
                                : item.resumeName
                                  ? item.resumeName
                                  : 'Tailored resume'
                            : item.companyName
                              ? item.companyName
                              : item.resumeName
                                ? item.resumeName
                                : 'Cover letter'}
                        </p>

                        {(item.type === 'analysis' || item.type === 'resume') && (
                          <p className="text-sm text-muted-foreground truncate mt-0.5">
                            <FileText className="w-3 h-3 inline mr-1" />
                            {item.resumeName || 'Resume'}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="hidden text-sm text-muted-foreground sm:inline">{formatDate(item.createdAt)}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-5 pb-5 pt-0 border-t border-border mt-0">
                        <div className="pt-4">
                          <p className="text-sm text-muted-foreground font-semibold mb-2">
                            {item.type === 'analysis' ? 'Scan result' : item.type === 'resume' ? 'Tailored resume' : 'Cover letter'}
                          </p>
                          <div className="p-4 rounded-[12px] bg-background border border-border max-h-72 overflow-y-auto">
                            <p className="text-sm text-foreground/80 font-medium leading-relaxed whitespace-pre-wrap">
                              {getPreview(item.result)}
                              {item.result.length > 200 && '...'}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
                            <span className="text-sm text-muted-foreground">
                              {new Date(item.createdAt).toLocaleString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                hour: 'numeric',
                                minute: '2-digit',
                              })}
                            </span>
                            <Link href={getDestinationHref(item)}>
                              <Button variant="outline" size="sm">
                                {item.type === 'analysis' ? 'Open scan' : item.type === 'resume' ? 'Open resume' : 'Open letter'}
                                                              </Button>
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {hasMore && (
              <div className="mt-6 flex justify-center">
                <Button
                  variant="outline"
                 
                  disabled={isLoadingMore}
                  onClick={() => void loadMore()}
                >
                  {isLoadingMore ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Loading…
                    </>
                  ) : (
                    'Load more'
                  )}
                </Button>
              </div>
            )}
          </>
        )}

        {filteredHistory.length > 0 && (
          <div className="mt-6 text-center text-sm text-muted-foreground">
            Showing {filteredHistory.length} {filteredHistory.length === 1 ? 'item' : 'items'}
            {filter !== 'all' && ' (filtered)'}
          </div>
        )}
      </div>
    </div>
  )
}
