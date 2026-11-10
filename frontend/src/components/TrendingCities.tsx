import { useCallback, useEffect, useRef, useState } from "react"
import { Link } from "react-router"
import { ChevronLeft, ChevronRight, MapPin, Star, TrendingUp } from "lucide-react"
import { customFetch } from "@/lib/utils"

type Period = "week" | "year"

interface ImageUrls {
    url?: string | null
    small_url?: string | null
}

interface TrendingCity {
    id: string
    name: string
    country: string
    category: string
    tags: string[]
    images: ImageUrls[]
    avg_rating: number
    review_count: number
}

interface TrendingResponse {
    data?: { places?: TrendingCity[]; total?: number }
}

const FILTERS: { value: Period; label: string }[] = [
    { value: "week", label: "This week" },
    { value: "year", label: "This year" },
]

const PAGE_SIZE = 10
const LOAD_MORE_THRESHOLD = 300 // px from the end that triggers the next page

const getImage = (city: TrendingCity): string | null => {
    const img = city.images?.find((i) => i.small_url || i.url)
    return img?.small_url || img?.url || null
}

function CityCard({ city }: { city: TrendingCity }) {
    const [failed, setFailed] = useState(false)
    const image = getImage(city)
    const hasRating = city.avg_rating > 0

    return (
        <Link
            to={`/places/id/${city.id}/?kind=city`}
            className="group relative block aspect-[3/4] w-40 shrink-0 snap-start overflow-hidden rounded-2xl bg-[var(--tint)] sm:w-44 lg:w-48"
        >
            {image && !failed ? (
                <img
                    src={image}
                    alt={city.name}
                    loading="lazy"
                    draggable={false}
                    onError={() => setFailed(true)}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
            ) : (
                <div className="flex h-full w-full items-center justify-center text-gray-400">
                    <MapPin size={28} />
                </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 space-y-0.5 p-3 text-white">
                <p className="truncate text-sm font-semibold">{city.name}</p>
                <p className="truncate text-xs text-white/80">{city.country}</p>

                <p className="flex items-center gap-1 pt-0.5 text-xs">
                    {hasRating ? (
                        <>
                            <Star
                                size={12}
                                className="fill-amber-400 text-amber-400"
                            />
                            <span className="font-semibold">
                                {city.avg_rating.toFixed(1)}
                            </span>
                            <span className="text-white/70">
                                ({city.review_count})
                            </span>
                        </>
                    ) : (
                        <span className="text-white/70">No reviews yet</span>
                    )}
                </p>
            </div>
        </Link>
    )
}

function ArrowButton({
    direction,
    onClick,
}: {
    direction: "left" | "right"
    onClick: () => void
}) {
    const isLeft = direction === "left"

    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={isLeft ? "Scroll left" : "Scroll right"}
            className={`absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border bg-white text-gray-800 shadow-md transition-colors hover:bg-[var(--tint)] sm:flex ${
                isLeft ? "-left-3" : "-right-3"
            }`}
        >
            {isLeft ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        </button>
    )
}

function TrendingCities() {
    const [period, setPeriod] = useState<Period>("week")
    const [cities, setCities] = useState<TrendingCity[]>([])
    const [total, setTotal] = useState(0)
    const [loading, setLoading] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)
    const [canScrollLeft, setCanScrollLeft] = useState(false)
    const [canScrollRight, setCanScrollRight] = useState(false)

    const scrollRef = useRef<HTMLDivElement>(null)
    const pageRef = useRef(1)
    const loadingMoreRef = useRef(false)
    const requestId = useRef(0) // ignores responses from an older period

    const hasMore = cities.length < total

    const fetchPage = async (p: Period, page: number) => {
        const params = new URLSearchParams({
            period: p,
            offset: String(page),
            limit: String(PAGE_SIZE),
        })

        const res = (await customFetch(
            `/city/trending/search/?${params.toString()}`
        )) as TrendingResponse

        return {
            places: res.data?.places ?? [],
            total: res.data?.total ?? 0,
        }
    }

    // First page, whenever the filter changes.
    useEffect(() => {
        const id = ++requestId.current

        pageRef.current = 1
        loadingMoreRef.current = false
        setLoading(true)
        setLoadingMore(false)
        setCities([])
        setTotal(0)
        scrollRef.current?.scrollTo({ left: 0 })

        const load = async () => {
            try {
                const data = await fetchPage(period, 1)
                if (id !== requestId.current) return
                setCities(data.places)
                setTotal(data.total)
            } catch {
                if (id !== requestId.current) return
                setCities([])
                setTotal(0)
            } finally {
                if (id === requestId.current) setLoading(false)
            }
        }

        load()
    }, [period])

    const loadMore = useCallback(async () => {
        if (loadingMoreRef.current) return

        const id = requestId.current
        const nextPage = pageRef.current + 1

        loadingMoreRef.current = true
        setLoadingMore(true)

        try {
            const data = await fetchPage(period, nextPage)
            if (id !== requestId.current) return

            pageRef.current = nextPage
            setTotal(data.total)
            setCities((current) => {
                // Guard against duplicates if the ranking shifted between pages.
                const seen = new Set(current.map((c) => c.id))
                return [...current, ...data.places.filter((c) => !seen.has(c.id))]
            })
        } catch {
            // Keep what we have; the user can scroll again to retry.
        } finally {
            if (id === requestId.current) {
                loadingMoreRef.current = false
                setLoadingMore(false)
            }
        }
    }, [period])

    const updateScrollState = useCallback(() => {
        const el = scrollRef.current
        if (!el) return

        const maxScroll = el.scrollWidth - el.clientWidth
        setCanScrollLeft(el.scrollLeft > 4)
        setCanScrollRight(el.scrollLeft < maxScroll - 4)

        const nearEnd = maxScroll - el.scrollLeft < LOAD_MORE_THRESHOLD
        if (nearEnd && cities.length < total && !loadingMoreRef.current) {
            loadMore()
        }
    }, [cities.length, total, loadMore])

    // Recompute arrows when the content changes (new page, new filter, resize).
    useEffect(() => {
        updateScrollState()

        window.addEventListener("resize", updateScrollState)
        return () => window.removeEventListener("resize", updateScrollState)
    }, [updateScrollState, loading])

    const scrollByPage = (direction: 1 | -1) => {
        const el = scrollRef.current
        if (!el) return

        el.scrollBy({
            left: direction * el.clientWidth * 0.9,
            behavior: "smooth",
        })
    }

    return (
        <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
                    <TrendingUp
                        size={18}
                        className="text-[var(--accent-deep)]"
                    />
                    Trending cities
                </h2>

                <div
                    role="tablist"
                    aria-label="Trending period"
                    className="flex gap-1 rounded-full bg-[var(--tint)] p-1"
                >
                    {FILTERS.map((f) => (
                        <button
                            key={f.value}
                            type="button"
                            role="tab"
                            aria-selected={period === f.value}
                            onClick={() => setPeriod(f.value)}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                period === f.value
                                    ? "bg-white text-[var(--accent-deep)]"
                                    : "text-gray-500 hover:text-gray-900"
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {!loading && cities.length === 0 ? (
                <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-gray-500">
                    No trending cities for this period yet.
                </p>
            ) : (
                <div className="relative">
                    {canScrollLeft && (
                        <ArrowButton
                            direction="left"
                            onClick={() => scrollByPage(-1)}
                        />
                    )}
                    {(canScrollRight || (hasMore && !loading)) && (
                        <ArrowButton
                            direction="right"
                            onClick={() => scrollByPage(1)}
                        />
                    )}

                    <div
                        ref={scrollRef}
                        onScroll={updateScrollState}
                        className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                        {loading
                            ? Array.from({ length: 6 }).map((_, i) => (
                                  <div
                                      key={i}
                                      className="aspect-[3/4] w-40 shrink-0 animate-pulse rounded-2xl bg-gray-100 sm:w-44 lg:w-48"
                                  />
                              ))
                            : cities.map((city) => (
                                  <CityCard key={city.id} city={city} />
                              ))}

                        {loadingMore && (
                            <div className="aspect-[3/4] w-40 shrink-0 animate-pulse rounded-2xl bg-gray-100 sm:w-44 lg:w-48" />
                        )}
                    </div>
                </div>
            )}
        </section>
    )
}

export default TrendingCities