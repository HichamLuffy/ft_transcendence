import { CATEGORY_LABEL, formatTime, type TripActivity } from "./types"

function ActivityCard({ activity, isLast }: { activity: TripActivity; isLast: boolean }) {
    return (
        <div className="flex gap-3">
            <div className="flex flex-col items-center">
                <div className="w-2.5 h-2.5 rounded-full bg-primary mt-1.5 shrink-0" />
                {!isLast && <div className="w-px flex-1 bg-border mt-1" />}
            </div>

            <div className="pb-5 flex-1">
                <p className="text-xs text-muted-foreground">{formatTime(activity.time)}</p>
                <p className="font-semibold">{activity.title}</p>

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