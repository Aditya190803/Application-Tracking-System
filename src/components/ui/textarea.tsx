import * as React from 'react'

import { cn } from '@/lib/utils'

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea 
    ref={ref} 
    className={cn(
      'flex min-h-[120px] w-full rounded-[12px] border border-input bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-signal transition-colors resize-none disabled:cursor-not-allowed disabled:opacity-50', 
      className
    )} 
    {...props} 
  />
))

Textarea.displayName = 'Textarea'
