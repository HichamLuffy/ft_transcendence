import { useState } from "react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import Button from "@/components/common/Button"
import type { TripActivity } from "./types"
import Modal from "@/components/common/Modal"
const CATEGORIES = [
    "food", "sightseeing", "transport", "lodging",
    "entertainment", "outdoor", "shopping", "nightlife", "other",
]

interface AddActivityModalProps {
    open: boolean
    onClose: () => void
    tripId: string
    dayCount: number
    defaultDay: number
    onCreated: (activity: TripActivity) => void
}

function AddActivityModal({ open, onClose, tripId, dayCount, defaultDay, onCreated }: AddActivityModalProps) {
    const { showToast } = useToast()
    const [submitting, setSubmitting] = useState(false)
    const [dayNumber, setDayNumber] = useState(defaultDay)
    const [time, setTime] = useState("09:00")
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [category, setCategory] = useState("other")
    const [placeName, setPlaceName] = useState("")
    // place_id search/autocomplete is a separate feature (see earlier discussion) —
    // for now this modal only sends free-text place_name.

    if (!open) return null

    const handleSubmit = async () => {
        if (!title.trim()) {
            showToast("Title is required", "error")
            return
        }

        setSubmitting(true)

        try {
            const res = await customFetch(`/trips/${tripId}/activity/create`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    day_number: dayNumber,
                    time: `${time}:00`,
                    title,
                    description: description || null,
                    category,
                    tags: [],
                    place_id: null,
                    place_name: placeName || null,
                }),
            })

            onCreated(res.data)
            onClose()
        } catch (err) {
            showToast(
                err instanceof Error
                    ? err.message
                    : "Could not create activity",
                "error"
            )
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-background rounded-xl p-5 w-full max-w-md space-y-3">
                <h2 className="text-lg font-semibold">Add Activity</h2>

                <div className="flex gap-2">
                    <select
                        value={dayNumber}
                        onChange={(e) => setDayNumber(Number(e.target.value))}
                        className="border rounded-md px-2 py-1.5 text-sm"
                    >
                        {Array.from({ length: dayCount }, (_, i) => i + 1).map((d) => (
                            <option key={d} value={d}>Day {d}</option>
                        ))}
                    </select>
                    <input
                        type="time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="border rounded-md px-2 py-1.5 text-sm flex-1"
                    />
                </div>

                <input
                    placeholder="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="border rounded-md px-3 py-2 text-sm w-full"
                />

                <textarea
                    placeholder="Description (optional)"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="border rounded-md px-3 py-2 text-sm w-full resize-none"
                    rows={2}
                />

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="border rounded-md px-2 py-1.5 text-sm w-full"
                >
                    {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                    ))}
                </select>

                <input
                    placeholder="Place name"
                    value={placeName}
                    onChange={(e) => setPlaceName(e.target.value)}
                    className="border rounded-md px-3 py-2 text-sm w-full"
                />

                <div className="flex justify-end gap-2 pt-2">
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button variant="primary" onClick={handleSubmit} disabled={submitting}>
                        {submitting ? "Adding..." : "Add Activity"}
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default AddActivityModal