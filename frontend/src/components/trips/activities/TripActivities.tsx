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
        percent: number
    }) => void
}

function TripActivities({ tripId, cityId,startDate, endDate, canAddActivity, canMarkDone = canAddActivity ,onProgressChange, }: TripActivitiesProps) {
    const [activities, setActivities] = useState<TripActivity[]>([])
    const [loading, setLoading] = useState(true)
    const [activeDay, setActiveDay] = useState<number | null>(null)
    const [modalOpen, setModalOpen] = useState(false)
    const { showToast } = useToast()
    const [showAllActivities, setShowAllActivities] = useState(false)

    const dayCount = tripDayCount(startDate, endDate)

    useEffect(() => {
        const fetchActivities = async () => {
            try {
                setLoading(true)
                const res = await customFetch(`/trips/${tripId}/activities`)
                const list: TripActivity[] = res.data || []
                setActivities(list)
                const days = [...new Set(list.map((a) => a.day_number))].sort((a, b) => a - b)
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
        const percent = total === 0 ? 0 : Math.floor((done * 100) / total)

        onProgressChange?.({ total, done, percent })
    }, [activities, onProgressChange])

    const daysWithActivities = [...new Set(activities.map((a) => a.day_number))].sort((a, b) => a - b)

    const activitiesForActiveDay = activities
        .filter((a) => a.day_number === activeDay)
        .sort((a, b) => a.time.localeCompare(b.time))

    const visibleActivities = showAllActivities
        ? activitiesForActiveDay
        : activitiesForActiveDay.slice(0, 4)

    const handleCreated = (activity: TripActivity) => {
        setActivities((current) => [...current, activity])
        setActiveDay(activity.day_number)
    }

    const handleToggleDone = async (activity: TripActivity) => {
        if (!isDayReached(startDate, activity.day_number)) {
            showToast("You can't mark an activity as done before its day", "error")
            return
        }
        const next = !activity.is_done
        setActivities((cur) => cur.map((a) => (a.id === activity.id ? { ...a, is_done: next } : a)))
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

    if (loading) return null // trip page already shows a top-level loader elsewhere; avoid a second spinner
    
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
                    {activitiesForActiveDay.length > 4 && (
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