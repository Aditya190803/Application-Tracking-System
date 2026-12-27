'use client';

import type { RecentAnalysis, RecentCoverLetter } from '@/components/dashboard/cover-letter/types';
import { Clock, FileEdit } from '@/components/ui/icons';

interface CoverLetterRecentHistoryProps {
  recentAnalyses: RecentAnalysis[];
  recentCoverLetters: RecentCoverLetter[];
  showHistory: boolean;
  onApplyAnalysis: (analysis: RecentAnalysis) => void;
  onLoadCoverLetter: (item: RecentCoverLetter) => void;
}

export function CoverLetterRecentHistory({
  recentAnalyses,
  recentCoverLetters,
  showHistory,
  onApplyAnalysis,
  onLoadCoverLetter,
}: CoverLetterRecentHistoryProps) {
  if (!showHistory) {
    return null;
  }

  return (
    <>
      {recentAnalyses.length > 0 && (
        <div className="mb-6">
          <p className="mb-2 flex items-center text-[15px] font-semibold text-foreground">
            <Clock className="mr-1.5 h-3.5 w-3.5" /> Recent scans
          </p>
          <div className="flex flex-col gap-2">
            {recentAnalyses.map((analysis) => (
              <button
                key={analysis.id}
                type="button"
                onClick={() => onApplyAnalysis(analysis)}
                className="flex items-center justify-between rounded-lg border border-border bg-background px-4 py-3 text-left transition-colors hover:border-foreground"
              >
                <div className="min-w-0 flex-1 pr-4">
                  <span className="block truncate text-sm font-semibold text-foreground">
                    {analysis.jobTitle && analysis.companyName
                      ? `${analysis.jobTitle} at ${analysis.companyName}`
                      : analysis.jobTitle
                        ? analysis.jobTitle
                        : analysis.resumeName
                          ? `Scan of ${analysis.resumeName}`
                          : 'Resume scan'}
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

      {recentCoverLetters.length > 0 && (
        <div className="mb-6">
          <p className="mb-2 flex items-center text-[15px] font-semibold text-foreground">
            <FileEdit className="mr-1.5 h-3.5 w-3.5" /> Recent cover letters
          </p>
          <div className="flex flex-col gap-2">
            {recentCoverLetters.map((cl) => (
              <button
                key={cl.id}
                type="button"
                onClick={() => onLoadCoverLetter(cl)}
                className="flex items-center justify-between rounded-lg border border-border bg-background px-4 py-3 text-left transition-colors hover:border-foreground"
              >
                <div className="min-w-0 flex-1 pr-4">
                  <span className="block truncate text-sm font-semibold text-foreground">
                    {cl.companyName
                      ? `Cover letter, ${cl.companyName}`
                      : cl.resumeName
                        ? `Cover letter, ${cl.resumeName}`
                        : 'Cover letter'}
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
    </>
  );
}
