import { LucideIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  icon: LucideIcon
  label: string
  value: string | number | React.ReactNode
  trend?: {
    value: number
    isPositive: boolean
  }
}

const StatCard = React.forwardRef<HTMLDivElement, StatCardProps>(
  ({ className, icon: Icon, label, value, trend, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("block-card p-6", className)}
        {...props}
      >
        <div className="flex items-start justify-between mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-secondary">
            <Icon className="h-5 w-5 text-foreground" />
          </div>
          {trend && (
            <div
              className={cn(
                "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-[4px]",
                trend.isPositive ? "bg-covered text-covered-foreground" : "bg-missing text-missing-foreground"
              )}
            >
              <span>
                {trend.isPositive ? "↑" : "↓"}
              </span>
              {Math.abs(trend.value)}%
            </div>
          )}
        </div>
        <div>
          <div className="text-4xl font-extrabold mb-1 text-foreground tracking-[-0.03em]">{value}</div>
          <div className="text-[15px] text-muted-foreground">{label}</div>
        </div>
      </div>
    )
  }
)

StatCard.displayName = "StatCard"

export { StatCard }
