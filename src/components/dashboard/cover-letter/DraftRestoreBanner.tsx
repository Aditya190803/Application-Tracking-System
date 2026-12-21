interface CoverLetterDraftRestoreBannerProps {
  onRestore: () => void
}

export function CoverLetterDraftRestoreBanner({ onRestore }: CoverLetterDraftRestoreBannerProps) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-covered px-4 py-3 text-covered-foreground">
      <p className="m-0 text-[15px] font-medium">Recovered a saved cover letter draft.</p>
      <button type="button" onClick={onRestore} className="text-[15px] font-semibold underline underline-offset-4">
        Restore draft
      </button>
    </div>
  )
}
