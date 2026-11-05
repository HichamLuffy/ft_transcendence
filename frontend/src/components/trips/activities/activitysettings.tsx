import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, Pencil, Trash2, Clock, CalendarDays } from "lucide-react"
import { type TripActivity } from "./types"
import { useToast } from "@/providers/ToastProvider"
import { customFetch } from "@/lib/utils"
import Button from "@/components/common/Button"
import ButtonAreYouSure from "@/components/common/ButtonAreYouSure"

interface TripActivitySettingsProps {
    tripId: string
    startDate: string
    endDate: string
    canEdit: boolean
}

function ActivitiesSettings({
    tripId,
    startDate,
    endDate,
    canEdit,
}: TripActivitySettingsProps) {
    const [activities, setActivities] = useState<TripActivity[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [deletingId, setDeletingId] = useState<string | null>(null)

    // null = activity list
    // activity = edit page
    const [editingActivity, setEditingActivity] =
        useState<TripActivity | null>(null)

    // Separate form state so Cancel actually cancels changes.
    const [draft, setDraft] = useState<TripActivity | null>(null)

    const { showToast } = useToast()

    /*
     * Number of days in the trip.
     *
     * We use the dates here instead of trusting the activity data,
     * so users can't accidentally move an activity outside the trip.
     */
    const dayCount = useMemo(() => {
        const start = new Date(`${startDate}T00:00:00`)
        const end = new Date(`${endDate}T00:00:00`)

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime()) ||
            end < start
        ) {
            return 1
        }

        const diff = end.getTime() - start.getTime()
        return Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24)) + 1)
    }, [startDate, endDate])

    /*
     * Load activities.
     */
    useEffect(() => {
        let cancelled = false

        const fetchActivities = async () => {
            try {
                setLoading(true)

                const res = await customFetch(
                    `/trips/${tripId}/activities`
                )

                if (cancelled) return

                const list: TripActivity[] = Array.isArray(res.data)
                    ? res.data
                    : []

                setActivities(list)
            } catch (err) {
                if (cancelled) return

                showToast(
                    err instanceof Error
                        ? err.message
                        : "Could not load activities",
                    "error"
                )
            } finally {
                if (!cancelled) {
                    setLoading(false)
                }
            }
        }

        fetchActivities()

        return () => {
            cancelled = true
        }
    }, [tripId, showToast])

    /*
     * Group activities by day.
     */
    const activitiesByDay = useMemo(() => {
        const groups = new Map<number, TripActivity[]>()

        for (const activity of activities) {
            const day = Number(activity.day_number)

            if (!Number.isInteger(day) || day < 1) {
                continue
            }

            if (!groups.has(day)) {
                groups.set(day, [])
            }

            groups.get(day)!.push(activity)
        }

        for (const dayActivities of groups.values()) {
            dayActivities.sort((a, b) =>
                String(a.time ?? "").localeCompare(
                    String(b.time ?? "")
                )
            )
        }

        return Array.from(groups.entries()).sort(
            ([dayA], [dayB]) => dayA - dayB
        )
    }, [activities])

    /*
     * Start editing an activity.
     */
    const handleEdit = (activity: TripActivity) => {
        if (!canEdit) return

        setEditingActivity(activity)

        // Clone the object so editing doesn't modify the list immediately.
        setDraft({ ...activity })
    }

    /*
     * Leave the edit page.
     */
    const handleBack = () => {
        if (saving) return

        setEditingActivity(null)
        setDraft(null)
    }

    /*
     * Update a draft field.
     */
    const updateDraft = <K extends keyof TripActivity>(
        field: K,
        value: TripActivity[K]
    ) => {
        setDraft((current) => {
            if (!current) return current

            return {
                ...current,
                [field]: value,
            }
        })
    }

    /*
     * Validate before sending PATCH.
     */
    const validateDraft = (): string | null => {
        if (!draft) {
            return "No activity selected"
        }

        const title = String(draft.title ?? "").trim()

        if (!title) {
            return "Activity name is required"
        }

        const day = Number(draft.day_number)

        if (!Number.isInteger(day)) {
            return "Day must be a whole number"
        }

        if (day < 1 || day > dayCount) {
            return `Day must be between 1 and ${dayCount}`
        }

        if (!draft.time) {
            return "Time is required"
        }

        return null
    }

    /*
     * Save activity.
     */
    const handleSave = async () => {
        if (!draft || !editingActivity || !canEdit) return

        const validationError = validateDraft()

        if (validationError) {
            showToast(validationError, "error")
            return
        }

        try {
            setSaving(true)

            const payload = {
                title: String(draft.title).trim(),
                description: draft.description?.trim() || null,
                day_number: Number(draft.day_number),
                time: draft.time,
                place_id: draft.place_id || null,
            }

            const res = await customFetch(
                `/trips/${tripId}/activity/${editingActivity.id}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            )

            const updatedActivity: TripActivity = res.data

            if (!updatedActivity?.id) {
                throw new Error("Server returned an invalid activity")
            }

            /*
             * Update the list without refetching everything.
             */
            setActivities((current) =>
                current.map((activity) =>
                    activity.id === updatedActivity.id
                        ? updatedActivity
                        : activity
                )
            )

            /*
             * Keep the user on the edit page and show the saved data.
             */
            setEditingActivity(updatedActivity)
            setDraft({ ...updatedActivity })

            showToast("Activity updated", "success")
        } catch (err) {
            showToast(
                err instanceof Error
                    ? err.message
                    : "Could not update activity",
                "error"
            )
        } finally {
            setSaving(false)
        }
    }

    /*
     * Delete activity.
     *
     * Uses a browser confirmation for now. You can replace this later
     * with your ButtonAreYouSure component.
     */
    const handleDelete = async (activity: TripActivity) => {
        if (!canEdit || deletingId) return
        try {
            setDeletingId(activity.id)

            await customFetch(
                `/trips/${tripId}/activity/${activity.id}/delete`,
                {
                    method: "DELETE",
                }
            )

            setActivities((current) =>
                current.filter(
                    (currentActivity) =>
                        currentActivity.id !== activity.id
                )
            )

            /*
             * If the deleted activity is currently being edited,
             * return to the activity list.
             */
            if (editingActivity?.id === activity.id) {
                setEditingActivity(null)
                setDraft(null)
            }

            showToast("Activity deleted", "success")
        } catch (err) {
            showToast(
                err instanceof Error
                    ? err.message
                    : "Could not delete activity",
                "error"
            )
        } finally {
            setDeletingId(null)
        }
    }

    /*
     * Loading state.
     */
    if (loading) {
        return (
            <div className="flex min-h-[240px] items-center justify-center">
                <p className="text-sm text-muted-foreground">
                    Loading activities...
                </p>
            </div>
        )
    }

    /*
     * EDIT VIEW
     */
    if (editingActivity && draft) {
        const hasChanges =
            JSON.stringify(editingActivity) !== JSON.stringify(draft)

        return (
            <div className="space-y-5">
                {/* Header */}
                <div className="flex items-center gap-3 border-b pb-4">
                    <button
                        type="button"
                        onClick={handleBack}
                        disabled={saving || !hasChanges}
                        aria-label="Back to activities"
                        className="
                            flex h-8 w-8 shrink-0 items-center justify-center
                            rounded-md
                            text-muted-foreground
                            transition-colors
                            hover:bg-muted
                            hover:text-foreground
                            disabled:pointer-events-none
                            disabled:opacity-50
                        "
                    >
                        <ArrowLeft size={18} />
                    </button>

                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <span>Activities</span>
                            <span>/</span>
                            <span className="truncate">
                                {draft.title || "Untitled activity"}
                            </span>
                        </div>

                        <h3 className="mt-0.5 text-sm font-semibold">
                            Edit activity
                        </h3>
                    </div>
                </div>

                {!canEdit && (
                    <div className="rounded-lg border bg-muted/30 px-3 py-2">
                        <p className="text-xs text-muted-foreground">
                            Only the creator or organizers can edit
                            activities.
                        </p>
                    </div>
                )}

                {/* Form */}
                <div className="space-y-4">
                    {/* Activity name */}
                    <div className="space-y-1.5">
                        <label
                            htmlFor="activity-title"
                            className="text-sm font-medium"
                        >
                            Activity name
                        </label>

                        <input
                            id="activity-title"
                            type="text"
                            value={draft.title ?? ""}
                            onChange={(e) =>
                                updateDraft(
                                    "title",
                                    e.target.value
                                )
                            }
                            disabled={!canEdit || saving}
                            maxLength={120}
                            placeholder="e.g. Visit the old medina"
                            className="
                                h-10 w-full rounded-lg border
                                bg-background px-3 text-sm
                                outline-none transition-colors
                                focus:border-primary
                                disabled:cursor-not-allowed
                                disabled:opacity-60
                            "
                        />

                        <p className="text-right text-[11px] text-muted-foreground">
                            {String(draft.title ?? "").length}/120
                        </p>
                    </div>

                    {/* Day + Time */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <label
                                htmlFor="activity-day"
                                className="text-sm font-medium"
                            >
                                Day
                            </label>

                            <div className="relative">
                                <CalendarDays
                                    size={15}
                                    className="
                                        pointer-events-none
                                        absolute left-3 top-1/2
                                        -translate-y-1/2
                                        text-[var(--accent-light)]
                                    "
                                />

                                <select
                                    id="activity-day"
                                    value={draft.day_number}
                                    onChange={(e) =>
                                        updateDraft(
                                            "day_number",
                                            Number(e.target.value)
                                        )
                                    }
                                    disabled={!canEdit || saving}
                                    className="
                                        h-10 w-full appearance-none
                                        rounded-lg border
                                        bg-background pl-9 pr-3
                                        text-sm outline-none
                                        focus:border-primary
                                        disabled:cursor-not-allowed
                                        disabled:opacity-60
                                    "
                                >
                                    {Array.from(
                                        { length: dayCount },
                                        (_, index) => index + 1
                                    ).map((day) => (
                                        <option key={day} value={day}>
                                            Day {day}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="activity-time"
                                className="text-sm font-medium"
                            >
                                Time
                            </label>

                            <div className="relative">
                                <Clock
                                    size={15}
                                    className="
                                        pointer-events-none
                                        absolute left-3 top-1/2
                                        -translate-y-1/2
                                        text-[var(--accent-light)]
                                    "
                                />

                                <input
                                    id="activity-time"
                                    type="time"
                                    value={draft.time ?? ""}
                                    onChange={(e) =>
                                        updateDraft(
                                            "time",
                                            e.target.value
                                        )
                                    }
                                    disabled={!canEdit || saving}
                                    className="
                                        h-10 w-full rounded-lg border
                                        bg-background pl-9 pr-3
                                        text-sm outline-none
                                        focus:border-primary
                                        disabled:cursor-not-allowed
                                        disabled:opacity-60
                                    "
                                />
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-1.5">
                        <label
                            htmlFor="activity-description"
                            className="text-sm font-medium"
                        >
                            Description
                        </label>

                        <textarea
                            id="activity-description"
                            value={draft.description ?? ""}
                            onChange={(e) =>
                                updateDraft(
                                    "description",
                                    e.target.value
                                )
                            }
                            disabled={!canEdit || saving}
                            maxLength={1000}
                            rows={5}
                            placeholder="Add some details about this activity..."
                            className="
                                w-full resize-none rounded-lg border
                                bg-background p-3 text-sm
                                outline-none transition-colors
                                focus:border-primary
                                disabled:cursor-not-allowed
                                disabled:opacity-60
                            "
                        />

                        <p className="text-right text-[11px] text-muted-foreground">
                            {String(draft.description ?? "").length}/1000
                        </p>
                    </div>

                    {/* Place */}
                    <div className="space-y-1.5">
                        <label
                            htmlFor="activity-place"
                            className="text-sm font-medium"
                        >
                            Place
                        </label>

                        <input
                            id="activity-place"
                            type="text"
                            value={draft.place_id ?? ""}
                            onChange={(e) =>
                                updateDraft(
                                    "place_id",
                                    e.target.value || null
                                )
                            }
                            disabled={!canEdit || saving}
                            placeholder="Place ID"
                            className="
                                h-10 w-full rounded-lg border
                                bg-background px-3 text-sm
                                outline-none transition-colors
                                focus:border-primary
                                disabled:cursor-not-allowed
                                disabled:opacity-60
                            "
                        />

                        <p className="text-[11px] text-muted-foreground">
                            Select a place from your place picker here
                            once it's connected.
                        </p>
                    </div>
                </div>

                {/* Footer */}
                {canEdit && (
                    <div className="flex items-center justify-between pt-2">
                        <ButtonAreYouSure
                            title="Delete activity?"
                            description={`Are you sure you want to delete "${editingActivity.title}"? This action cannot be undone.`}
                            confirmText="Delete"
                            cancelText="Cancel"
                            variant="danger"
                            onClick={() => handleDelete(editingActivity)}
                        >
                            <Trash2 size={14} />
                            <span className="ml-1.5">Delete</span>
                        </ButtonAreYouSure>

                        <div className="flex justify-end gap-2">
                            <Button
                                variant="ghost"
                                onClick={() => setEditingActivity(null)}
                                disabled={saving}
                            >
                                Cancel
                            </Button>

                            <Button
                                variant="primary"
                                disabled={saving}
                                onClick={handleSave}
                            >
                                {saving ? "Saving..." : "Save"}
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        )
    }

    /*
     * ACTIVITY LIST VIEW
     */
    return (
        <div className="space-y-5">
            {/* Header */}
            <div>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    Activities
                </h3>

                <p className="mt-1 text-xs text-muted-foreground">
                    Manage the activities planned for this trip.
                </p>
            </div>

            {/* Empty state */}
            {activities.length === 0 ? (
                <div className="rounded-xl border border-dashed p-8 text-center">
                    <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                        <CalendarDays
                            size={18}
                            className="text-muted-foreground"
                        />
                    </div>

                    <p className="text-sm font-medium">
                        No activities planned
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                        Activities added to this trip will appear here.
                    </p>
                </div>
            ) : (
                <div className="space-y-5">
                    {activitiesByDay.map(
                        ([day, dayActivities]) => (
                            <section key={day} className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                        Day {day}
                                    </p>

                                    <p className="text-[11px] text-muted-foreground">
                                        {dayActivities.length}{" "}
                                        {dayActivities.length === 1
                                            ? "activity"
                                            : "activities"}
                                    </p>
                                </div>

                                <div className="overflow-hidden rounded-lg border bg-background">
                                    {dayActivities.map(
                                        (activity, index) => (
                                            <div
                                                key={activity.id}
                                                className={`
                                                    flex items-center gap-3
                                                    px-4 py-3 rounded-lg
                                                    transition-colors hover:bg-[var(--tint)] 
                                                    ${
                                                    index !== dayActivities.length - 1 ? "mb-1" : ""
                                                }`}
                                            >
                                                {/* Time */}
                                                <div className="w-14 shrink-0 text-center">
                                                    <p className="text-xs font-medium">
                                                        {activity.time}
                                                    </p>
                                                </div>

                                                {/* Activity info */}
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium">
                                                        {activity.title}
                                                    </p>

                                                    {activity.description && (
                                                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                                            {
                                                                activity.description
                                                            }
                                                        </p>
                                                    )}
                                                </div>

                                                {/* Actions */}
                                                {canEdit && (
                                                    <div className="flex shrink-0 items-center gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            className="h-8 border-none px-2 shadow-none"
                                                            disabled={
                                                                deletingId !==
                                                                    null
                                                            }
                                                            onClick={() =>
                                                                handleEdit(
                                                                    activity
                                                                )
                                                            }
                                                            aria-label={`Edit ${activity.title}`}
                                                        >
                                                            <Pencil
                                                                size={14}
                                                            />

                                                            <span className="ml-1.5">
                                                                Edit
                                                            </span>
                                                        </Button>

                                                        <ButtonAreYouSure
                                                            title="Delete activity?"
                                                            description={`Are you sure you want to delete "${activity.title}"? This action cannot be undone.`}
                                                            confirmText="Delete"
                                                            cancelText="Cancel"
                                                            variant="danger"
                                                            onClick={() => handleDelete(activity)}
                                                            className="h-8 px-2"
                                                        >
                                                            <Trash2 size={14} />
                                                        </ButtonAreYouSure>
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    )}
                                </div>
                            </section>
                        )
                    )}
                </div>
            )}
        </div>
    )
}

export default ActivitiesSettings
