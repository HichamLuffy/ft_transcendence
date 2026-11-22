import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import DayTabs from "./DayTabs"
import ActivityCard from "./activvityCard"
import AddActivityModal from "./AddActivityModal"
import { tripDayCount, dayDateLabel, type TripActivity } from "./types"
import { CalendarDays } from "lucide-react"
import { EmptyState } from "@/components/common/EmptyState"
import { isDayReached } from "@/lib/tripRules"

interface TripActivitiesProps {
    tripId: string
    cityId: string
    startDate: string
    endDate: string
    canAddActivity: boolean
    canMarkDone?: boolean
    onProgressChange?: (progress: {
        total: number
        done: number
    }) => void
}

const PREVIEW_COUNT = 4

function getDays(list: TripActivity[]) {
    const days: number[] = []
    for (const activity of list) {
        if (!days.includes(activity.day_number)) {
            days.push(activity.day_number)
        }
    }
    return days.sort((a, b) => a - b)
}

function TripActivities({ tripId, cityId,startDate, endDate, canAddActivity, canMarkDone = canAddActivity ,onProgressChange, }: TripActivitiesProps) {
    const [activities, setActivities] = useState<TripActivity[]>([])
    const [loading, setLoading] = useState(true)
    const [activeDay, setActiveDay] = useState<number | null>(1)
    const [modalOpen, setModalOpen] = useState(false)
    const [showAllActivities, setShowAllActivities] = useState(false)
    const { showToast } = useToast()

    const dayCount = tripDayCount(startDate, endDate)

    useEffect(() => {
        const fetchActivities = async () => {
            try {
                setLoading(true)
                const res = await customFetch(`/trips/${tripId}/activities`)
                const list: TripActivity[] = res.data || []
                setActivities(list)

                const days = getDays(list)
                if (days.length > 0) setActiveDay(days[0])
            } catch (err) {
                showToast(err instanceof Error ? err.message : "Could not load activities", "error")
            } finally {
                setLoading(false)
            }
        }
        fetchActivities()
    }, [tripId])

    useEffect(() => {
        const total = activities.length
        const done = activities.filter((a) => a.is_done).length
        onProgressChange?.({ total, done })
    }, [activities, onProgressChange])

    const daysWithActivities = getDays(activities)

    const activitiesForActiveDay = activities
        .filter((a) => a.day_number === activeDay)
        .sort((a, b) => a.time.localeCompare(b.time))

    const visibleActivities = showAllActivities
        ? activitiesForActiveDay
        : activitiesForActiveDay.slice(0, PREVIEW_COUNT)

    const handleCreated = (activity: TripActivity) => {
        setActivities((current) => [...current, activity])
        setActiveDay(activity.day_number)
    }

    const setDone = (activityId: TripActivity["id"], value: boolean) => {
        setActivities((current) => 
            current.map((a) => a.id === activityId ? {...a, is_done: value} : a)
        )
    }

    const handleToggleDone = async (activity: TripActivity) => {
        if (!isDayReached(startDate, activity.day_number)) {
            showToast("You can't mark an activity as done before its day", "error")
            return
        }
        const next = !activity.is_done
        setDone(activity.id, next)
        try {
            await customFetch(`/trips/${tripId}/activity/${activity.id}/done`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ is_done: next }),
            })
        } catch (err) {
            setActivities((cur) => cur.map((a) => (a.id === activity.id ? { ...a, is_done: !next } : a)))
            showToast(err instanceof Error ? err.message : "Could not update activity", "error")
        }
    }

    if (loading) return null
    
    return (
        <div className="rounded-md  space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-muted-foreground">SHARED ITINERARY</h2>
                <DayTabs
                    days={daysWithActivities}
                    activeDay={activeDay ?? 0}
                    onChange={(day) => {
                        setActiveDay(day)
                        setShowAllActivities(false)
                    }}
                />
            </div>
            <div className="rounded-md border p-4 space-y-4" >
            {daysWithActivities.length === 0 ? (
                <EmptyState
                    title="Your itinerary is looking empty"
                    message="Start adding activities to make the most of your trip."
                    icon={CalendarDays}
                />
            ) : (
                <div>
                    <p className="font-semibold">
                        Day {activeDay} · {dayDateLabel(startDate, activeDay ?? 1)}
                    </p>
                    <p className="text-xs text-muted-foreground mb-3">
                        {activitiesForActiveDay.length} activities scheduled
                    </p>

                    {visibleActivities.map((activity, index) => (
                        <ActivityCard
                            key={activity.id}
                            activity={activity}
                            isLast={index === visibleActivities.length - 1}
                            canMarkDone={canMarkDone && isDayReached(startDate, activity.day_number)}
                            onToggleDone={handleToggleDone}
                        />
                    ))}
                    {activitiesForActiveDay.length > PREVIEW_COUNT  && (
                        <button
                            onClick={() => setShowAllActivities((prev) => !prev)}
                            className="w-full text-sm font-medium text-primary hover:text-primary/80 py-2 transition-colors"
                        >
                            {showAllActivities
                                ? "Show less"
                                : `Show all ${activitiesForActiveDay.length} activities`}
                        </button>
                    )}
                </div>
            )}

            {canAddActivity && (
                <button
                    onClick={() => setModalOpen(true)}
                    className="w-full border border-dashed rounded-xl py-3 flex items-center justify-center gap-2 text-primary text-sm font-medium hover:bg-[var(--tint)] transition-colors cursor-pointer"
                >
                    <Plus size={16} />
                    Add Activity
                </button>
            )}

            <AddActivityModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                tripId={tripId}
                cityId={cityId}
                dayCount={dayCount}
                defaultDay={activeDay ?? 1}
                onCreated={handleCreated}
                existingActivities={activities}
            />
            </div>
        </div>
    )
}

export default TripActivities