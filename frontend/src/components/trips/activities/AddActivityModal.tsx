import { useEffect, useRef, useState } from "react"
import { MapPin, Star, Check } from "lucide-react"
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
    cityId?: string
    dayCount: number
    defaultDay: number
    onCreated: (activity: TripActivity) => void
}

interface Place {
    id?: string | null
    name?: string | null
    latitude?: number | null
    longitude?: number | null
    review_count?: number
    avg_rating?: number
}

interface PlaceSearchResponse {
    data?: {
        places?: Place[]
        total?: number
    }
}

const inputClass =
    "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none transition-colors " +
    "focus:border-[var(--accent-deep)] focus:ring-[var(--accent-light)]/50"

function Field({
    label,
    optional,
    error,
    children,
}: {
    label: string
    optional?: boolean
    error?: string
    children: React.ReactNode
}) {
    return (
        <div className="space-y-1.5">
            <label className="flex items-baseline gap-1.5 text-sm font-medium">
                {label}
                {optional && (
                    <span className="text-xs font-normal text-muted-foreground">
                        optional
                    </span>
                )}
            </label>
            {children}
            {error && (
                <p role="alert" className="text-xs text-red-600">
                    {error}
                </p>
            )}
        </div>
    )
}

function AddActivityModal({
    open,
    onClose,
    tripId,
    cityId,
    dayCount,
    defaultDay,
    onCreated,
}: AddActivityModalProps) {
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
    const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null)

    const [places, setPlaces] = useState<Place[]>([])
    const [loadingPlaces, setLoadingPlaces] = useState(false)
    const [showPlaceResults, setShowPlaceResults] = useState(false)

    const [recommendedPlaces, setRecommendedPlaces] = useState<Place[]>([])
    const [loadingRecommendations, setLoadingRecommendations] = useState(false)

    // Reset the form whenever the modal opens.
    useEffect(() => {
        if (!open) return

        setDayNumber(defaultDay)
        setTime("09:00")
        setTitle("")
        setDescription("")
        setCategory("sightseeing")
        setPlaceName("")
        setSelectedPlaceId(null)
        setPlaces([])
        setRecommendedPlaces([])
        setLoadingPlaces(false)
        setLoadingRecommendations(false)
        setShowPlaceResults(false)
        setTouched(false)

        requestAnimationFrame(() => titleRef.current?.focus())
    }, [open, defaultDay])

    // Search places by name.
    useEffect(() => {
        if (!open || !showPlaceResults || !cityId) return

        let cancelled = false

        const timeout = setTimeout(async () => {
            setLoadingPlaces(true)

            try {
                const params = new URLSearchParams({
                    name: placeName.trim(),
                    offset: "1",
                })

                const response = await customFetch(
                    `/places/search/${encodeURIComponent(cityId)}?${params.toString()}`
                ) as PlaceSearchResponse

                if (!cancelled) {
                    setPlaces(response.data?.places ?? [])
                }
            } catch {
                if (!cancelled) setPlaces([])
            } finally {
                if (!cancelled) setLoadingPlaces(false)
            }
        }, 300)

        return () => {
            cancelled = true
            clearTimeout(timeout)
        }
    }, [open, showPlaceResults, placeName, cityId])

    // Recommend places whose tags match the selected category.
    useEffect(() => {
        if (!open || !cityId || !category) {
            setRecommendedPlaces([])
            return
        }

        let cancelled = false

        const fetchRecommendations = async () => {
            setLoadingRecommendations(true)

            try {
                const params = new URLSearchParams({
                    name: "",
                    offset: "1",
                })

                params.append("tags", category)

                const response = await customFetch(
                    `/places/search/${encodeURIComponent(cityId)}?${params.toString()}`
                ) as PlaceSearchResponse

                if (!cancelled) {
                    setRecommendedPlaces(response.data?.places ?? [])
                }
            } catch {
                if (!cancelled) setRecommendedPlaces([])
            } finally {
                if (!cancelled) setLoadingRecommendations(false)
            }
        }

        fetchRecommendations()

        return () => {
            cancelled = true
        }
    }, [open, cityId, category])

    if (!open) return null

    const titleError =
        touched && !title.trim()
            ? "Give your activity a name"
            : undefined

    const handlePlaceChange = (value: string) => {
        setPlaceName(value)
        setSelectedPlaceId(null)
        setShowPlaceResults(true)
    }

    // Both search results and recommendations use this handler.
    const handlePlaceSelect = (place: Place) => {
        if (!place.name) return

        setPlaceName(place.name)
        setSelectedPlaceId(place.id ?? null)
        setShowPlaceResults(false)
    }

    const handleSubmit = async () => {
        setTouched(true)

        if (!title.trim() || submitting) return

        setSubmitting(true)

        try {
            const res = await customFetch(
                `/trips/${tripId}/activity/create`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        day_number: dayNumber,
                        time: `${time}:00`,
                        title: title.trim(),
                        description: description.trim() || null,
                        category,
                        tags: [],
                        place_id: selectedPlaceId,
                        place_name: placeName.trim() || null,
                    }),
                }
            )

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
        <Modal
            open={open}
            onClose={onClose}
            title="Add Activity"
            className="max-w-md"
        >
            <div className="space-y-5">
                <Field label="What are you planning?" error={titleError}>
                    <input
                        ref={titleRef}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        onBlur={() => setTouched(true)}
                        onKeyDown={(e) =>
                            e.key === "Enter" && handleSubmit()
                        }
                        placeholder="e.g. Dinner at Jemaa el-Fnaa"
                        maxLength={100}
                        aria-invalid={!!titleError}
                        className={`${inputClass} ${
                            titleError ? "border-red-500" : ""
                        }`}
                    />
                </Field>

                <Field label="What kind of activity?">
                    <CategoryPicker
                        value={category}
                        onChange={setCategory}
                    />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                    <Field label="Day">
                        <select
                            value={dayNumber}
                            onChange={(e) =>
                                setDayNumber(Number(e.target.value))
                            }
                            className={inputClass}
                        >
                            {Array.from(
                                { length: dayCount },
                                (_, i) => i + 1
                            ).map((day) => (
                                <option key={day} value={day}>
                                    Day {day}
                                </option>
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
                        <MapPin
                            size={16}
                            className="pointer-events-none absolute left-3 top-3 text-muted-foreground"
                        />

                        <input
                            value={placeName}
                            onChange={(e) =>
                                handlePlaceChange(e.target.value)
                            }
                            onFocus={() => setShowPlaceResults(true)}
                            onKeyDown={(e) => {
                                if (e.key === "Escape") {
                                    setShowPlaceResults(false)
                                }
                            }}
                            placeholder="Search restaurants, museums..."
                            autoComplete="off"
                            role="combobox"
                            aria-expanded={showPlaceResults}
                            aria-autocomplete="list"
                            className={`${inputClass} pl-9`}
                        />

                        {showPlaceResults && (
                            <div
                                role="listbox"
                                className="absolute z-50 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border border-border bg-white shadow-lg"
                            >
                                {!cityId ? (
                                    <p className="px-3 py-2 text-sm text-muted-foreground">
                                        City information is unavailable.
                                    </p>
                                ) : loadingPlaces ? (
                                    <p className="px-3 py-2 text-sm text-muted-foreground">
                                        Searching places...
                                    </p>
                                ) : places.length > 0 ? (
                                    places.map((place, index) => (
                                        <button
                                            key={place.id ?? `${place.name}-${index}`}
                                            type="button"
                                            role="option"
                                            aria-selected={
                                                !!place.id &&
                                                selectedPlaceId === place.id
                                            }
                                            onMouseDown={(e) =>
                                                e.preventDefault()
                                            }
                                            onClick={() =>
                                                handlePlaceSelect(place)
                                            }
                                            className="w-full px-3 py-2 text-left text-sm transition-colors hover:bg-gray-100"
                                        >
                                            <span className="block font-medium">
                                                {place.name || "Unnamed place"}
                                            </span>

                                            {!!place.avg_rating && place.avg_rating > 0 && (
                                                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                                    <Star
                                                        size={12}
                                                        className="fill-amber-400 text-amber-400"
                                                    />
                                                    {place.avg_rating.toFixed(1)}
                                                    {" · "}
                                                    {place.review_count ?? 0} reviews
                                                </span>
                                            )}
                                        </button>
                                    ))
                                ) : (
                                    <p className="px-3 py-2 text-sm text-muted-foreground">
                                        No places found. You can still use
                                        your custom place name.
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    {selectedPlaceId && (
                        <p className="text-xs text-muted-foreground">
                            Existing place selected
                        </p>
                    )}

                    {/* Recommended places for the selected category */}
                    <div className="mt-3 space-y-2">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium">
                                Recommended places
                            </p>
                            <span className="text-xs capitalize text-muted-foreground">
                                {category}
                            </span>
                        </div>

                        {!cityId ? (
                            <p className="text-xs text-muted-foreground">
                                City information is unavailable.
                            </p>
                        ) : loadingRecommendations ? (
                            <p className="py-2 text-sm text-muted-foreground">
                                Finding recommendations...
                            </p>
                        ) : recommendedPlaces.length > 0 ? (
                            <div className="flex gap-2 overflow-x-auto pb-2">
                                {recommendedPlaces.map((place, index) => {
                                    const isSelected =
                                        !!place.id &&
                                        selectedPlaceId === place.id

                                    return (
                                        <button
                                            key={place.id ?? `${place.name}-${index}`}
                                            type="button"
                                            onClick={() =>
                                                handlePlaceSelect(place)
                                            }
                                            className={`min-w-[145px] max-w-[180px] flex-1 rounded-xl border p-3 text-left transition-colors ${
                                                isSelected
                                                    ? "border-[var(--accent-deep)] bg-[var(--accent-light)]/20"
                                                    : "border-border bg-white hover:border-[var(--accent-deep)] hover:bg-gray-50"
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <span className="line-clamp-2 text-sm font-medium">
                                                    {place.name || "Unnamed place"}
                                                </span>

                                                {isSelected && (
                                                    <Check
                                                        size={15}
                                                        className="shrink-0 text-[var(--accent-deep)]"
                                                    />
                                                )}
                                            </div>

                                            <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                                                <Star
                                                    size={13}
                                                    className="fill-amber-400 text-amber-400"
                                                />
                                                <span>
                                                    {place.avg_rating != null
                                                        ? place.avg_rating.toFixed(1)
                                                        : "No rating"}
                                                </span>
                                                {place.review_count != null && (
                                                    <span>
                                                        ({place.review_count})
                                                    </span>
                                                )}
                                            </div>
                                        </button>
                                    )
                                })}
                            </div>
                        ) : (
                            <p className="py-2 text-xs text-muted-foreground">
                                No recommendations for this category yet.
                            </p>
                        )}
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
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        onClick={handleSubmit}
                        disabled={submitting || !title.trim()}
                    >
                        {submitting ? "Adding..." : "Add Activity"}
                    </Button>
                </div>
            </div>
        </Modal>
    )
}

export default AddActivityModal