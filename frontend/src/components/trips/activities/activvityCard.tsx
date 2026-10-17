
import { CATEGORY_LABEL, formatTime, type TripActivity } from "./types"
import { Check } from "lucide-react";

interface ActivityCardProps {
    activity: TripActivity
    isLast: boolean
    canMarkDone: boolean
    onToggleDone: (activity: TripActivity) => void
}

function ActivityCard({ activity, isLast, canMarkDone, onToggleDone }: ActivityCardProps) {
    const check = (
        <span
            className={`flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors ${
                activity.is_done
                    ? "border-[var(--accent-deep)] bg-[var(--accent-deep)] text-white"
                    : "border-[var(--accent-light)] bg-white"
            }`}
        >
            {activity.is_done && <Check size={12} strokeWidth={3} />}
        </span>
    )
    
    return (
        <div className="flex gap-3">
            <div className="flex flex-col items-center">
                <div className="mt-1 shrink-0">
                    {canMarkDone ? (
                        <button
                            type="button"
                            onClick={() => onToggleDone(activity)}
                            aria-pressed={activity.is_done}
                            aria-label={activity.is_done ? "Mark as not done" : "Mark as done"}
                            className="rounded-full hover:scale-110 transition-transform"
                        >
                            {check}
                        </button>
                    ) : (
                        check
                    )}
                </div>
                {!isLast && <div className="mt-1 w-px flex-1 bg-border" />}
            </div>

            <div className="pb-5 flex-1">
                <p className="text-xs text-muted-foreground">{formatTime(activity.time)}</p>
                <p className={`font-semibold ${activity.is_done ? "line-through text-muted-foreground" : ""}`}>
                    {activity.title}
                </p>

                <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                        {CATEGORY_LABEL[activity.category] ?? activity.category}
                    </span>
                    {(activity.place_name) && (
                        <span className="text-xs text-muted-foreground">{activity.place_name}</span>
                    )}
                </div>

                <div className="flex items-center gap-1.5 mt-1.5">
                    <img
                        src={activity.suggested_by_image_url || "/default.png"}
                        className="w-4 h-4 rounded-full object-cover"
                        alt={activity.suggested_by_full_name}
                    />
                    <span className="text-xs italic text-muted-foreground">
                        Suggested by {activity.suggested_by_full_name}
                    </span>
                </div>
            </div>
        </div>
    )
}

export default ActivityCard