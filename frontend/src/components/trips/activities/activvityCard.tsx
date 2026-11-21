import { Check, MapPin } from "lucide-react"
import { formatTime, type TripActivity } from "./types"
import { getCategory } from "./categories"

interface ActivityCardProps {
    activity: TripActivity
    isLast: boolean
    canMarkDone: boolean
    onToggleDone: (activity: TripActivity) => void
}

function ActivityCard({ activity, isLast, canMarkDone, onToggleDone }: ActivityCardProps) {
    const { icon: CategoryIcon, label, chip, dot } = getCategory(activity.category)

    return (
        <div className="flex gap-3">
            {/* Timeline: category icon, purely decorative */}
            <div className="flex flex-col items-center">
                <span className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${dot}`}>
                    <CategoryIcon size={16} />
                </span>
                {!isLast && <div className="mt-1 w-px flex-1 bg-border" />}
            </div>

            {/* Content */}
            <div className={`flex min-w-0 flex-1 items-start gap-3 pb-5 ${activity.is_done ? "opacity-60" : ""}`}>
                <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">{formatTime(activity.time)}</p>
                    <p className={`font-semibold [overflow-wrap:anywhere] ${activity.is_done ? "line-through" : ""}`}>
                        {activity.title}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${chip}`}>
                            {label}
                        </span>
                        {activity.place_name && (
                            <span className="flex min-w-0 items-start gap-1 text-xs text-muted-foreground">
                                <MapPin size={12} className="mt-0.5 shrink-0" />
                                <span className="[overflow-wrap:anywhere]">{activity.place_name}</span>
                            </span>
                        )}
                    </div>

                    <div className="mt-1.5 flex items-center gap-1.5">
                        <img
                            src={activity.suggested_by_image_url || "/default.png"}
                            alt=""
                            className="h-4 w-4 shrink-0 rounded-full object-cover"
                        />
                        <span className="min-w-0 truncate text-xs italic text-muted-foreground">
                            Suggested by {activity.suggested_by_full_name}
                        </span>
                    </div>
                </div>

                {/* Done toggle: a real checkbox look */}
                {canMarkDone ? (
                    <button
                        type="button"
                        onClick={() => onToggleDone(activity)}
                        aria-pressed={activity.is_done}
                        aria-label={`${activity.is_done ? "Mark as not done" : "Mark as done"}: ${activity.title}`}
                        title={activity.is_done ? "Mark as not done" : "Mark as done"}
                        className="group -m-2 shrink-0 rounded-full p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                    >
                        <span
                            className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition-all active:scale-90 ${
                                activity.is_done
                                    ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                                    : "border-muted-foreground/40 bg-white text-transparent group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]"
                            }`}
                        >
                            <Check size={16} strokeWidth={3} />
                        </span>
                    </button>
                ) : (
                    activity.is_done && (
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                            <Check size={16} strokeWidth={3} />
                        </span>
                    )
                )}
            </div>
        </div>
    )
}

export default ActivityCard