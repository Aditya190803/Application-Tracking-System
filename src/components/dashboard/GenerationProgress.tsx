'use client'

import { CheckCircle, Loader2 } from '@/components/ui/icons'

interface GenerationProgressProps {
  title: string
  steps: string[]
  activeStep: number
  estimatedSecondsRemaining: number
  retryMessage?: string | null
  queueLabel?: string
}

export function GenerationProgress({
  title,
  steps,
  activeStep,
  estimatedSecondsRemaining,
  retryMessage,
  queueLabel,
}: GenerationProgressProps) {
  return (
    <div className="text-center space-y-4 max-w-sm w-full">
      <h3 className="text-2xl font-semibold tracking-[-0.035em] text-foreground">{title}</h3>

      <div className="rounded-lg bg-card px-4 py-3 text-left text-sm text-muted-foreground">
        <p>Estimated wait: ~{estimatedSecondsRemaining}s</p>
        <p>Queue: {queueLabel || 'Processing request'}</p>
        {retryMessage && <p className="text-missing-foreground mt-1">{retryMessage}</p>}
      </div>

      <div className="space-y-3 mt-4">
        {steps.map((step, index) => (
          <div key={index} className="flex items-center gap-3">
            {index < activeStep ? (
              <CheckCircle className="w-5 h-5 text-covered-foreground flex-shrink-0" />
            ) : index === activeStep ? (
              <Loader2 className="w-5 h-5 text-signal animate-spin flex-shrink-0" />
            ) : (
              <div className="w-5 h-5 rounded-full border-2 border-input flex-shrink-0" />
            )}
            <span
              className={`text-[15px] font-medium text-left ${
                index < activeStep
                  ? 'text-muted-foreground'
                  : index === activeStep
                    ? 'text-foreground'
                    : 'text-muted-foreground'
              }`}
            >
              {step}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
