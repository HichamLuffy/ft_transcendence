import { useEffect, useId, useRef, useState } from "react"
import { MapPin, Star, Check, X, Search } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import Button from "@/components/common/Button"
import Modal from "@/components/common/Modal"
import { CategoryPicker } from "./CategoryPicker"
import type { TripActivity } from "./types"
import { findTimeConflict } from "./activityTime"
import { LIMITS } from "@/lib/tripRules"

interface AddActivityModalProps {
    open: boolean
    onClose: () => void
    tripId: string
    cityId?: string
    dayCount: number
    defaultDay: number
    onCreated: (activity: TripActivity) => void
    existingActivities: TripActivity[]
}

interface Place {
    id?: string | null
    name?: string | null
    latitude?: number | null
    longitude?: number | null
    review_count?: number
    avg_rating?: number
    cover_photo_url?: string | null
    images?: { url?: string | null }[]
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
    htmlFor,
    optional,
    error,
    children,
}: {
    label: string
    htmlFor?: string
    optional?: boolean
    error?: string
    children: React.ReactNode
}) {
    return (
        <div className="space-y-1.5">
            <label
                htmlFor={htmlFor}
                className="flex items-baseline gap-1.5 text-sm font-medium"
            >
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

function getPlaceImage(place: Place): string | null {
    return place.cover_photo_url || place.images?.find((i) => i.url)?.url || null
}

function PlaceCard({
    place,
    selected,
    onSelect,
}: {
    place: Place
    selected: boolean
    onSelect: (place: Place) => void
}) {
    const [imageFailed, setImageFailed] = useState(false)
    const image = getPlaceImage(place)
    const hasRating = !!place.avg_rating && place.avg_rating > 0

    return (
        <button
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(place)}
            className={`group overflow-hidden rounded-xl border bg-white text-left transition-colors ${
                selected
                    ? "border-[var(--accent-deep)] ring-2 ring-[var(--accent-light)]/60"
                    : "border-border hover:border-[var(--accent-deep)]"
            }`}
        >
            <div className="relative aspect-[4/3] w-full bg-gray-100">
                {image && !imageFailed ? (
                    <img
                        src={image}
                        alt=""
                        loading="lazy"
                        onError={() => setImageFailed(true)}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <MapPin size={22} />
                    </div>
                )}

                {selected && (
                    <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-deep)] text-white">
                        <Check size={14} />
                    </span>
                )}
            </div>

            <div className="space-y-0.5 px-2.5 py-2">
                <span className="line-clamp-1 text-sm font-medium">
                    {place.name || "Unnamed place"}
                </span>

                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    {hasRating ? (
                        <>
                            <Star
                                size={12}
                                className="fill-amber-400 text-amber-400"
                            />
                            {place.avg_rating!.toFixed(1)}
                            <span>({place.review_count ?? 0})</span>
                        </>
                    ) : (
                        "No reviews yet"
                    )}
                </span>
            </div>
        </button>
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
    existingActivities,
}: AddActivityModalProps) {
    const { showToast } = useToast()
    const titleRef = useRef<HTMLInputElement>(null)
    const uid = useId()

    const ids = {
        title: `${uid}-title`,
        day: `${uid}-day`,
        time: `${uid}-time`,
        place: `${uid}-place`,
        notes: `${uid}-notes`,
    }

    const [submitting, setSubmitting] = useState(false)
    const [touched, setTouched] = useState(false)
    const [dayNumber, setDayNumber] = useState(defaultDay)
    const [time, setTime] = useState("09:00")
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [category, setCategory] = useState("other")

    const [placeName, setPlaceName] = useState("")
    const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null)

    const [searchResults, setSearchResults] = useState<Place[]>([])
    const [loadingSearch, setLoadingSearch] = useState(false)

    const [recommendedPlaces, setRecommendedPlaces] = useState<Place[]>([])
    const [loadingRecommendations, setLoadingRecommendations] = useState(false)

    const query = placeName.trim()
    const isSearching = !selectedPlaceId && query.length > 0

    const conflict = findTimeConflict(existingActivities, dayNumber, time)
    const timeError = conflict
        ? `Too close to "${conflict.title}" (${conflict.time?.slice(0, 5)}). Keep at least 1 hour between activities`
        : undefined
    const canSubmit = !!title.trim() && !!time && !conflict && !submitting

    // Reset the form whenever the modal opens.
    useEffect(() => {
        if (!open) return

        setDayNumber(defaultDay)
        setTime("09:00")
        setTitle("")
        setDescription("")
        setCategory("other")
        setPlaceName("")
        setSelectedPlaceId(null)
        setSearchResults([])
        setRecommendedPlaces([])
        setLoadingSearch(false)
        setLoadingRecommendations(false)
        setTouched(false)

        requestAnimationFrame(() => titleRef.current?.focus())
    }, [open, defaultDay])

    // Search places by name while the user types.
    useEffect(() => {
        if (!open || !cityId || !isSearching) {
            setSearchResults([])
            setLoadingSearch(false)
            return
        }

        let cancelled = false

        const timeout = setTimeout(async () => {
            setLoadingSearch(true)

            try {
                const params = new URLSearchParams({
                    name: query,
                    offset: "1",
                })

                const response = (await customFetch(
                    `/places/search/${encodeURIComponent(cityId)}?${params.toString()}`
                )) as PlaceSearchResponse

                if (!cancelled) {
                    setSearchResults(response.data?.places ?? [])
                }
            } catch {
                if (!cancelled) setSearchResults([])
            } finally {
                if (!cancelled) setLoadingSearch(false)
            }
        }, 300)

        return () => {
            cancelled = true
            clearTimeout(timeout)
        }
    }, [open, cityId, query, isSearching])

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

                const response = (await customFetch(
                    `/places/search/${encodeURIComponent(cityId)}?${params.toString()}`
                )) as PlaceSearchResponse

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
        touched && !title.trim() ? "Give your activity a name" : undefined

    const handlePlaceChange = (value: string) => {
        setPlaceName(value)
        setSelectedPlaceId(null)
    }

    const handlePlaceSelect = (place: Place) => {
        if (!place.name) return

        setPlaceName(place.name)
        setSelectedPlaceId(place.id ?? null)
    }

    const clearPlace = () => {
        setPlaceName("")
        setSelectedPlaceId(null)
    }

    const handleSubmit = async () => {
        setTouched(true)

        if (!canSubmit) return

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
                    place_id: selectedPlaceId,
                    place_name: placeName.trim() || null,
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

    const listPlaces = isSearching ? searchResults : recommendedPlaces
    const listLoading = isSearching ? loadingSearch : loadingRecommendations
    const hasSelectedCustomName = !selectedPlaceId && query.length > 0

    const renderList = () => {
        if (!cityId) {
            return (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                    City information is unavailable, so places can&rsquo;t be
                    searched.
                </p>
            )
        }

        if (listLoading) {
            return (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                    {isSearching
                        ? "Searching places..."
                        : "Finding recommendations..."}
                </p>
            )
        }

        if (listPlaces.length === 0) {
            return (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                    {isSearching
                        ? `No places match \u201c${query}\u201d. It will be saved as a custom place.`
                        : "No recommendations for this category yet."}
                </p>
            )
        }

        return (
            <div className="grid grid-cols-2 gap-2.5">
                {listPlaces.map((place, index) => (
                    <PlaceCard
                        key={place.id ?? `${place.name}-${index}`}
                        place={place}
                        selected={
                            !!place.id && selectedPlaceId === place.id
                        }
                        onSelect={handlePlaceSelect}
                    />
                ))}
            </div>
        )
    }

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Add Activity"
            className="max-w-md md:max-w-4xl"
        >
            <div className="space-y-5">
                <div className="grid gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-6">
                    {/* Left: what and when */}
                    <div className="space-y-5">
                        <Field
                            label="What are you planning?"
                            htmlFor={ids.title}
                            error={titleError}
                        >
                            <input
                                id={ids.title}
                                ref={titleRef}
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                onBlur={() => setTouched(true)}
                                onKeyDown={(e) =>
                                    e.key === "Enter" && handleSubmit()
                                }
                                placeholder="e.g. Dinner at Jemaa el-Fnaa"
                                maxLength={LIMITS.ACTIVITY_TITLE_MAX}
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
                            <Field label="Day" htmlFor={ids.day}>
                                <select
                                    id={ids.day}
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

                            <Field label="Time" htmlFor={ids.time} error={timeError}>
                                <input
                                    id={ids.time}
                                    type="time"
                                    required
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    aria-invalid={!!timeError}
                                    className={`${inputClass} ${timeError ? "border-red-500" : ""}`}
                                />
                            </Field>
                        </div>

                        <Field label="Notes" htmlFor={ids.notes} optional>
                            <textarea
                                id={ids.notes}
                                value={description}
                                maxLength={LIMITS.ACTIVITY_DESC_MAX}
                                onChange={(e) =>
                                    setDescription(e.target.value)
                                }
                                placeholder="Anything the group should know?"
                                rows={3}
                                className={`${inputClass} resize-none`}
                            />
                        </Field>
                    </div>

                    {/* Right: where */}
                    <div className="flex min-w-0 flex-col gap-3 md:rounded-xl md:border md:border-border md:bg-gray-50/60 md:p-4">
                        <Field label="Place" htmlFor={ids.place} optional>
                            {selectedPlaceId ? (
                                <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--accent-deep)] bg-[var(--accent-light)]/20 px-3 py-2.5">
                                    <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
                                        <MapPin
                                            size={16}
                                            className="shrink-0 text-[var(--accent-deep)]"
                                        />
                                        <span className="truncate">
                                            {placeName}
                                        </span>
                                    </span>

                                    <button
                                        type="button"
                                        onClick={clearPlace}
                                        aria-label="Remove selected place"
                                        className="shrink-0 rounded p-1 text-muted-foreground transition-colors hover:bg-white hover:text-foreground"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ) : (
                                <div className="relative">
                                    <Search
                                        size={16}
                                        className="pointer-events-none absolute left-3 top-3 text-muted-foreground"
                                    />

                                    <input
                                        id={ids.place}
                                        value={placeName}
                                        onChange={(e) =>
                                            handlePlaceChange(e.target.value)
                                        }
                                        placeholder="Search restaurants, museums..."
                                        maxLength={LIMITS.PLACE_NAME_MAX}
                                        autoComplete="off"
                                        className={`${inputClass} pl-9`}
                                    />
                                </div>
                            )}
                        </Field>

                        <div className="flex items-baseline justify-between gap-2">
                            <p className="text-sm font-medium">
                                {isSearching ? "Results" : "Recommended"}
                            </p>

                            {!isSearching && (
                                <span className="text-xs capitalize text-muted-foreground">
                                    {category}
                                </span>
                            )}
                        </div>

                        <div className="max-h-72 min-h-[8rem] overflow-y-auto p-0.5 md:max-h-[26rem] md:flex-1">
                            {renderList()}
                        </div>

                        {hasSelectedCustomName && listPlaces.length > 0 && (
                            <p className="text-xs text-muted-foreground">
                                Not listed? &ldquo;{query}&rdquo; will be saved
                                as a custom place.
                            </p>
                        )}
                    </div>
                </div>

                <div className="sticky bottom-0 -mx-1 flex justify-end gap-2 border-t border-border bg-background px-1 pt-3">
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        onClick={handleSubmit}
                        disabled={!canSubmit}
                    >
                        {submitting ? "Adding..." : "Add Activity"}
                    </Button>
                </div>
            </div>
        </Modal>
    )
}

export default AddActivityModal