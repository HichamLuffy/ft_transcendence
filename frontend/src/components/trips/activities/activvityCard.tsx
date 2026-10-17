import { Check, MapPin } from "lucide-react"
import { formatTime, type TripActivity } from "./types"
import { getCategory } from "./categories"

function ActivityCard({ activity, isLast, canMarkDone, onToggleDone }: ActivityCardProps) {
    const { icon: CategoryIcon, label } = getCategory(activity.category)

    const check = (
        <span
            className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors ${
                activity.is_done
                    ? "border-[var(--accent-deep)] bg-[var(--accent-deep)] text-white"
                    : "border-[var(--accent-light)] bg-white"
            }`}
        >
            {activity.is_done && <Check size={14} strokeWidth={3} />}
        </span>
    )

    return (
        <div className="flex gap-3">
            <div className="flex flex-col items-center">
                {canMarkDone ? (
                    <button
                        type="button"
                        onClick={() => onToggleDone(activity)}
                        aria-pressed={activity.is_done}
                        aria-label={activity.is_done ? "Mark as not done" : "Mark as done"}
                        className="-m-2 rounded-full p-2 transition-transform hover:scale-110" // 40px hit area
                    >
                        {check}
                    </button>
                ) : check}
                {!isLast && <div className="mt-1 w-px flex-1 bg-border" />}
            </div>

            <div className={`flex-1 pb-5 transition-opacity ${activity.is_done ? "opacity-60" : ""}`}>
                <div className="flex items-start justify-between gap-2">
                    <div>
                        <p className="text-xs text-muted-foreground">{formatTime(activity.time)}</p>
                        <p className={`font-semibold ${activity.is_done ? "line-through" : ""}`}>
                            {activity.title}
                        </p>
                    </div>
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-secondary px-2 py-1 text-xs text-muted-foreground">
                        <CategoryIcon size={12} /> {label}
                    </span>
                </div>

                {activity.place_name && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin size={12} /> {activity.place_name}
                    </p>
                )}

                <div className="mt-1.5 flex items-center gap-1.5">
                    <img
                        src={activity.suggested_by_image_url || "/default.png"}
                        alt=""
                        className="h-4 w-4 rounded-full object-cover"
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