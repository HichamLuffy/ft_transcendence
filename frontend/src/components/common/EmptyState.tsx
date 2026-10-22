import React from "react"
import { type LucideIcon, Inbox } from "lucide-react"
import { cn } from "@/lib/utils"

interface EmptyStateProps {
  title?: string
  message: string
  icon?: LucideIcon
  action?: {
    label: string
    onClick: () => void
  }
  className?: string
}

export function EmptyState({
  title = "No results found",
  message,
  icon: Icon = Inbox,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center",
        className
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground shadow-xs sm:h-16 sm:w-16">
        <Icon className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={1.75} />
      </div>

      <h3 className="mt-4 text-base font-semibold text-foreground sm:text-lg">
        {title}
      </h3>

      <p className="mt-1.5 max-w-sm text-xs text-muted-foreground sm:text-sm">
        {message}
      </p>

      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-5 inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground shadow-xs transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}