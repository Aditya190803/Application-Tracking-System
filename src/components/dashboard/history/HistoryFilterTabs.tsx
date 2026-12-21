import type { HistoryType } from '@/types/domain'

interface HistoryFilterTabsProps {
  filter: 'all' | HistoryType
  onChange: (filter: 'all' | HistoryType) => void
}

export function HistoryFilterTabs({ filter, onChange }: HistoryFilterTabsProps) {
  return (
    <div className="mb-6 flex w-fit max-w-full flex-wrap items-center gap-1 rounded-full border border-border bg-card p-1" role="group" aria-label="Filter history">
      {[
        { key: 'all' as const, label: 'All' },
        { key: 'analysis' as const, label: 'Scans' },
        { key: 'cover-letter' as const, label: 'Cover letters' },
        { key: 'resume' as const, label: 'Resumes' },
      ].map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          aria-pressed={filter === tab.key}
          className={`min-h-9 rounded-full px-4 text-[15px] font-semibold transition-colors ${
            filter === tab.key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
