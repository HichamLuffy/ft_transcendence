import { Link } from "react-router"
import { Check, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface PendingUserRowProps {
    userId: string
    fullName: string
    imageUrl: string | null
    subtitle?: string | null
    busy?: boolean
    onAccept?: () => void
    onDecline?: () => void
    acceptLabel?: string
    declineLabel?: string
    className?: string
}

function PendingUserRow({
    userId,
    fullName,
    imageUrl,
    subtitle,
    busy = false,
    onAccept,
    onDecline,
    acceptLabel = "Accept",
    declineLabel = "Decline",
    className,
}: PendingUserRowProps) {
    return (
        <div className={cn("flex items-center gap-3 -mx-2 px-2 py-1.5 rounded-lg hover:bg-[var(--tint)] transition-colors", className)}>
            <Link to={`/profile/${userId}`} className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-9 h-9 rounded-full overflow-hidden bg-accent shrink-0">
                    <img src={imageUrl || "/default.png"} className="w-full h-full object-cover" alt={fullName} />
                </div>
                <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{fullName}</p>
                    {subtitle && <p
                            title={subtitle}
                            className="text-xs text-muted-foreground line-clamp-3 [overflow-wrap:anywhere]"
                        >
                            {subtitle}
                        </p>}
                </div>
            </Link>

            <div className="flex items-center gap-1 shrink-0">
                {onAccept && (
                    <button
                        type="button"
                        title={acceptLabel}
                        aria-label={`${acceptLabel} ${fullName}`}
                        disabled={busy}
                        onClick={onAccept}
                        className="p-1.5 rounded-full text-teal-700 hover:bg-teal-500/10 disabled:opacity-50 transition-colors"
                    >
                        <Check size={16} />
                    </button>
                )}
                {onDecline && (
                    <button
                        type="button"
                        title={declineLabel}
                        aria-label={`${declineLabel} ${fullName}`}
                        disabled={busy}
                        onClick={onDecline}
                        className="p-1.5 rounded-full text-rose-700 hover:bg-rose-500/10 disabled:opacity-50 transition-colors"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>
        </div>
    )
}

export default PendingUserRow
