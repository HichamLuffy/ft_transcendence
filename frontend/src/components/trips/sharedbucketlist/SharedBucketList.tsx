import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router"
import { Bookmark, Users, MapPin, Star, MapPinned } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { EmptyState } from "@/components/common/EmptyState"
import { useToast } from "@/providers/ToastProvider"

type Sort = "popular" | "rating" | "reviews"

const SORTS: { key: Sort; label: string }[] = [
    { key: "popular", label: "Most saved" },
    { key: "rating", label: "Top rated" },
    { key: "reviews", label: "Most reviewed" },
]

interface Saver {
    user_id: string
    full_name: string
    image_url: string | null
}

interface PlaceImage {
    url: string
    small_url: string | null
}

interface BucketlistPlace {
    place: {
        id: string
        name: string
        city: string | null
        country: string | null
        top_category: string | null
        tags: string[] | null
        images: PlaceImage[]
        avg_rating: number
        review_count: number
    }
    savers: Saver[]
}

type Filter = "all" | "shared" | "mine"

const PAGE_SIZE = 4

const firstName = (name: string) => name.split(" ")[0]

function describeSavers(savers: Saver[], currentUserId?: string) {
    const me = savers.some((s) => s.user_id === currentUserId)
    const others = savers.filter((s) => s.user_id !== currentUserId)
    const rest = others.length - 1
    const plural = (n: number) => `${n} other${n > 1 ? "s" : ""}`

    if (me && others.length === 0) return "Only you saved this"
    if (me && others.length === 1) return `You and ${firstName(others[0].full_name)} saved this`
    if (me) return `You, ${firstName(others[0].full_name)} and ${plural(rest)} saved this`
    if (others.length === 1) return `${others[0].full_name} saved this`
    return `${firstName(others[0].full_name)} and ${plural(rest)} saved this`
}

const AvatarStack = ({ savers }: { savers: Saver[] }) => (
    <div className="flex -space-x-2 shrink-0">
        {savers.slice(0, 3).map((s) => (
            <img
                key={s.user_id}
                src={s.image_url || "/default.png"}
                alt={s.full_name}
                title={s.full_name}
                className="w-6 h-6 rounded-full object-cover ring-2 ring-background"
            />
        ))}
        {savers.length > 3 && (
            <span className="w-6 h-6 rounded-full bg-muted text-[10px] font-medium flex items-center justify-center ring-2 ring-background">
                +{savers.length - 3}
            </span>
        )}
    </div>
)

const Rating = ({ rating, count }: { rating: number; count: number }) =>
    count > 0 ? (
        <span className="flex items-center gap-1 text-xs">
            <Star size={13} className="fill-amber-400 text-amber-400" />
            <span className="font-semibold">{rating.toFixed(1)}</span>
            <span className="text-muted-foreground">({count})</span>
        </span>
    ) : (
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star size={13} />
            No reviews yet
        </span>
    )

const BucketlistPlaceCard = ({ item, currentUserId }: { item: BucketlistPlace; currentUserId?: string }) => {
    const { place, savers } = item
    const isShared = savers.length > 1
    const cover = place.images?.[0]
    const coverSrc = cover?.small_url || cover?.url
    const tags = (place.tags ?? []).slice(0, 3)
    const extraTags = (place.tags?.length ?? 0) - tags.length
    const location = [place.city, place.country].filter(Boolean).join(", ")
    

    return (
        <Link
            to={`/places/id/${place.id}/?kind=place`}
            className={`group flex gap-3 rounded-xl border p-3 transition-colors hover:bg-[var(--tint)] ${
                isShared ? "border-primary/30 bg-primary/5" : "bg-background"
            }`}
        >
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-lg overflow-hidden bg-muted shrink-0">
                {coverSrc ? (
                    <img
                        src={coverSrc}
                        alt={place.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <MapPin size={20} />
                    </div>
                )}
            </div>

            <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-sm line-clamp-1">{place.name}</h3>
                    {isShared && (
                        <span className="flex items-center gap-1 rounded-full bg-primary/10 text-primary text-[11px] font-medium px-2 py-0.5 shrink-0">
                            <Users size={11} /> Shared
                        </span>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {location && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin size={12} /> {location}
                        </span>
                    )}
                    <Rating rating={place.avg_rating} count={place.review_count} />
                </div>

                {tags.length > 0 && (
                    <div className="flex flex-wrap">
                        {tags.map((t) => (
                            <span key={t} className="px-0.5 py-0.5 text-[11px] capitalize text-muted-foreground">
                                #{t}
                            </span>
                        ))}
                        {extraTags > 0 && (
                            <span className="px-0.5 py-0.5 text-[11px] text-muted-foreground">
                                +{extraTags}
                            </span>
                        )}
                    </div>
                )}

                <div className="flex items-center gap-2 mt-auto pt-1">
                    <AvatarStack savers={savers} />
                    <p className="text-xs text-muted-foreground truncate">
                        {describeSavers(savers, currentUserId)}
                    </p>
                </div>
            </div>
        </Link>
    )
}

const Skeleton = () => (
    <div className="space-y-3 animate-pulse">
        {[0, 1].map((i) => (
            <div key={i} className="flex gap-3 rounded-xl border p-3">
                <div className="w-24 h-24 rounded-lg bg-muted" />
                <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 w-2/3 rounded bg-muted" />
                    <div className="h-3 w-1/3 rounded bg-muted" />
                </div>
            </div>
        ))}
    </div>
)

interface Props {
    tripId: string
    currentUserId?: string
    cityName?: string | null
}

function SharedBucketList({ tripId, currentUserId, cityName }: Props) {
    const { showToast } = useToast()
    const [items, setItems] = useState<BucketlistPlace[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState<Filter>("all")
    const [visible, setVisible] = useState(PAGE_SIZE)
    const [sort, setSort] = useState<Sort>("popular")


    useEffect(() => {
        let cancelled = false
        const load = async () => {
            try {
                setLoading(true)
                const res = await customFetch(`/trips/${tripId}/bucketlist`)
                if (!cancelled) setItems(res.data || [])
            } catch (err) {
                if (!cancelled)
                    showToast(err instanceof Error ? err.message : "Could not load the bucket list", "error")
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        load()
        return () => { cancelled = true }
    }, [tripId, showToast])

    useEffect(() => setVisible(PAGE_SIZE), [filter, sort])

    const counts = useMemo(() => ({
        all: items.length,
        shared: items.filter((i) => i.savers.length > 1).length,
        mine: items.filter((i) => i.savers.some((s) => s.user_id === currentUserId)).length,
    }), [items, currentUserId])

    const filtered = useMemo(() => {
        let list = items
        if (filter === "shared") list = items.filter((i) => i.savers.length > 1)
        if (filter === "mine") list = items.filter((i) => i.savers.some((s) => s.user_id === currentUserId))

        if (sort === "popular") return list  // server order: most saved first, then most recent

        return [...list].sort((a, b) => {
            const A = a.place, B = b.place
            // places with no reviews always go last, so a 0.0 never beats a real score
            if ((A.review_count > 0) !== (B.review_count > 0)) return A.review_count > 0 ? -1 : 1
            if (sort === "rating") {
                return B.avg_rating - A.avg_rating || B.review_count - A.review_count
            }
            return B.review_count - A.review_count || B.avg_rating - A.avg_rating
        })
    }, [items, filter, sort, currentUserId])

    const FILTERS: { key: Filter; label: string }[] = [
        { key: "all", label: "All" },
        { key: "shared", label: "Shared" },
        { key: "mine", label: "Mine" },
    ]

    return (
        <section className="space-y-3">
            <div>
                <h2 className="flex items-center gap-2 text-lg font-bold">
                    <Bookmark size={18} /> Shared bucket list
                </h2>
                <p className="text-xs text-muted-foreground">
                    {cityName ? `Places in ${cityName}` : "Places in this city"} your crew saved
                </p>
            </div>

            {loading ? (
                <Skeleton />
            ) : items.length === 0 ? (
                <EmptyState
                    title="Nothing to explore yet"
                    message="Places saved by your trip members in this city will appear here."
                    icon={MapPinned}
                />
            ) : (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex gap-2">
                            {FILTERS.map(({ key, label }) => (
                                <button
                                    key={key}
                                    onClick={() => setFilter(key)}
                                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                                        filter === key
                                            ? "bg-primary text-primary-foreground border-primary"
                                            : "hover:bg-[var(--tint)]"
                                    }`}
                                >
                                    {label} · {counts[key]}
                                </button>
                            ))}
                        </div>

                        <label className="flex items-center gap-2 text-xs text-muted-foreground">
                            Sort by
                            <select
                                value={sort}
                                onChange={(e) => setSort(e.target.value as Sort)}
                                className="rounded-lg border bg-background px-2 py-1 text-xs font-medium text-foreground outline-none focus:ring-2 focus:ring-primary/30"
                            >
                                {SORTS.map(({ key, label }) => (
                                    <option key={key} value={key}>{label}</option>
                                ))}
                            </select>
                        </label>
                    </div>

                    {filtered.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-4 text-center">
                            {filter === "shared"
                                ? "No place has been saved by more than one member yet."
                                : "You haven't saved any place in this city yet."}
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {filtered.slice(0, visible).map((item) => (
                                <BucketlistPlaceCard key={item.place.id} item={item} currentUserId={currentUserId} />
                            ))}
                        </div>
                    )}

                    {filtered.length > visible && (
                        <button
                            onClick={() => setVisible((v) => v + PAGE_SIZE)}
                            className="w-full rounded-lg border py-2 text-sm font-medium hover:bg-[var(--tint)] transition-colors"
                        >
                            Show more ({filtered.length - visible})
                        </button>
                    )}
                </>
            )}
        </section>
    )
}

export default SharedBucketList