import { useEffect, useRef, useState } from "react"
import { MapPin } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import Button from "@/components/common/Button"
import Modal from "@/components/common/Modal"
import { CategoryPicker } from "./CategoryPicker"
import type { TripActivity } from "./types"

interface AddActivityModalProps {
    open: boolean
    onClose: () => void
    tripId: string
    dayCount: number
    defaultDay: number
    onCreated: (activity: TripActivity) => void
}

const inputClass =
    "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none transition-colors " +
    "focus:border-[var(--accent-deep)] focus:ring-[var(--accent-light)]/50"

function Field({ label, optional, error, children }: {
    label: string
    optional?: boolean
    error?: string
    children: React.ReactNode
}) {
    return (
        <div className="space-y-1.5">
            <label className="flex items-baseline gap-1.5 text-sm font-medium">
                {label}
                {optional && <span className="text-xs font-normal text-muted-foreground">optional</span>}
            </label>
            {children}
            {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
        </div>
    )
}

function AddActivityModal({ open, onClose, tripId, dayCount, defaultDay, onCreated }: AddActivityModalProps) {
    const { showToast } = useToast()
    const titleRef = useRef<HTMLInputElement>(null)

    const [submitting, setSubmitting] = useState(false)
    const [touched, setTouched] = useState(false)
    const [dayNumber, setDayNumber] = useState(defaultDay)
    const [time, setTime] = useState("09:00")
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [category, setCategory] = useState("sightseeing")
    const [placeName, setPlaceName] = useState("")

    // Fresh form every time it opens, starting on the day the user was viewing
    useEffect(() => {
        if (!open) return
        setDayNumber(defaultDay)
        setTime("09:00")
        setTitle("")
        setDescription("")
        setCategory("sightseeing")
        setPlaceName("")
        setTouched(false)
        requestAnimationFrame(() => titleRef.current?.focus())
    }, [open, defaultDay])

    if (!open) return null

    const titleError = touched && !title.trim() ? "Give your activity a name" : undefined

    const handleSubmit = async () => {
        setTouched(true)
        if (!title.trim() || submitting) return

        setSubmitting(true)
        try {
            const res = await customFetch(`/trips/${tripId}/activity/create`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    day_number: dayNumber,
                    time: `${time}:00`,
                    title: title.trim(),
                    description: description.trim() || null,
                    category,
                    tags: [],
                    place_id: null,
                    place_name: placeName.trim() || null,
                }),
            })
            onCreated(res.data)
            onClose()
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Could not create activity", "error")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <Modal open={open} onClose={onClose} title="Add Activity" className="max-w-md">
            <div className="space-y-5">
                <Field label="What are you planning?" error={titleError}>
                    <input
                        ref={titleRef}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        onBlur={() => setTouched(true)}
                        onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                        placeholder="e.g. Dinner at Jemaa el-Fnaa"
                        maxLength={100}
                        aria-invalid={!!titleError}
                        className={`${inputClass} ${titleError ? "border-red-500" : ""}`}
                    />
                </Field>

                <Field label="What kind of activity?">
                    <CategoryPicker value={category} onChange={setCategory} />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                    <Field label="Day">
                        <select
                            value={dayNumber}
                            onChange={(e) => setDayNumber(Number(e.target.value))}
                            className={inputClass}
                        >
                            {Array.from({ length: dayCount }, (_, i) => i + 1).map((d) => (
                                <option key={d} value={d}>Day {d}</option>
                            ))}
                        </select>
                    </Field>
                    <Field label="Time">
                        <input
                            type="time"
                            value={time}
                            onChange={(e) => setTime(e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                </div>

                <Field label="Place" optional>
                    <div className="relative">
                        <MapPin size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                            value={placeName}
                            onChange={(e) => setPlaceName(e.target.value)}
                            placeholder="Restaurant, museum, address..."
                            className={`${inputClass} pl-9`}
                        />
                    </div>
                </Field>

                <Field label="Notes" optional>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Anything the group should know?"
                        rows={2}
                        className={`${inputClass} resize-none`}
                    />
                </Field>

                <div className="sticky bottom-0 -mx-1 flex justify-end gap-2 bg-background px-1 pt-2">
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button variant="primary" onClick={handleSubmit} disabled={submitting || !title.trim()}>
                        {submitting ? "Adding..." : "Add Activity"}
                    </Button>
                </div>
            </div>
        </Modal>
    )
}

export default AddActivityModal