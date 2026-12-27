'use client';

import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { CheckCircle, Copy, Download, RefreshCw, Sparkles } from '@/components/ui/icons';

interface CoverLetterResultPanelProps {
  coverLetter: string;
  copied: boolean;
  isGenerating: boolean;
  onCopy: () => void;
  onDownload: () => void;
  onCopyMarkdown: () => void;
  onExportPdf: () => void;
  onExportDocx: () => void;
  onNewLetter: () => void;
}

export function CoverLetterResultPanel({
  coverLetter,
  copied,
  isGenerating,
  onCopy,
  onDownload,
  onCopyMarkdown,
  onExportPdf,
  onExportDocx,
  onNewLetter,
}: CoverLetterResultPanelProps) {
  return (
    <section className="rounded-xl border border-border bg-card p-6 sm:p-10">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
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
          <Button variant="outline" onClick={onCopy}>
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
          <Button variant="outline" onClick={onDownload}>
            <Download className="h-4 w-4" />
            Download .txt
          </Button>
          <Button variant="outline" onClick={onCopyMarkdown}>
            <Copy className="h-4 w-4" />
            Copy as Markdown
          </Button>
          <Button variant="outline" onClick={onExportPdf}>
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
          <Button variant="outline" onClick={onExportDocx}>
            <Download className="h-4 w-4" />
            Download .docx
          </Button>
          <Button variant="outline" onClick={onNewLetter} disabled={isGenerating}>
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
  );
}
