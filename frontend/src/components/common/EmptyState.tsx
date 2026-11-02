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
        "flex flex-col items-center gap-2 py-6 text-center",
        className
      )}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--accent-deep)]">
        <Icon size={20} />
      </div>

      <p className="text-sm font-semibold text-gray-900">{title}</p>

      <p className="max-w-[240px] text-xs text-gray-500">{message}</p>

      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-2 inline-flex cursor-pointer items-center justify-center rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}