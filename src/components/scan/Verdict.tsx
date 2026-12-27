import type { ReactNode } from 'react'

interface VerdictProps {
  score: number
  note: string
  changes: string[]
  children?: ReactNode
}

/** The answer under the two pages: how close, and what to change first. */
export function Verdict({ score, note, changes, children }: VerdictProps) {
  return (
    <section aria-label="Result" className="grid rounded-xl border border-border bg-card lg:grid-cols-[19rem_minmax(0,1fr)]">
      <div className="border-b border-border p-6 lg:border-b-0 lg:border-r lg:p-7">
        <p className="text-[84px] font-semibold leading-[0.9] tracking-[-0.06em]">
          {score}
          <span className="text-[34px] tracking-[-0.03em]">%</span>
          <span className="sr-only"> match</span>
        </p>
        <p className="mt-4 text-[15px] text-muted-foreground">{note}</p>
        {children}
      </div>
      <div className="p-6 lg:p-7">
        <h2 className="mb-2 text-[22px] font-semibold tracking-[-0.02em]">What to change first</h2>
        {changes.length > 0 ? (
          <ol>
            {changes.map((change, index) => (
              <li key={index} className="grid grid-cols-[1.75rem_minmax(0,1fr)] border-t border-border py-3 text-base leading-relaxed">
                <span className="text-muted-foreground">{index + 1}</span>
                {change}
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-muted-foreground">The scan didn&apos;t suggest any changes.</p>
        )}
      </div>
    </section>
  )
}
