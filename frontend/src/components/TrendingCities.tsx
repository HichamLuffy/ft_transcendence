import { useEffect, useRef, useState } from "react"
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
const LOAD_MORE_THRESHOLD = 300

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
                <div className="flex h-full w-full items-center justify-center text-accent">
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
    const [loading, setLoading] = useState(true)
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        let ignore = false
        setLoading(true)
        scrollRef.current?.scrollTo({ left: 0 })

        customFetch(`/city/trending/search/?period=${period}&offset=1&limit=10`)
            .then((res) => {
                if (!ignore) setCities((res as TrendingResponse).data?.places ?? [])
            })
            .catch(() => {
                if (!ignore) setCities([])
            })
            .finally(() => {
                if (!ignore) setLoading(false)
            })

        return () => {
            ignore = true
        }
    }, [period])

    const scrollByPage = (direction: 1 | -1) => {
        scrollRef.current?.scrollBy({
            left: direction * scrollRef.current.clientWidth * 0.9,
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
                    <ArrowButton direction="left" onClick={() => scrollByPage(-1)} />
                    <ArrowButton direction="right" onClick={() => scrollByPage(1)} />

                    <div
                        ref={scrollRef}
                        className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                        {loading
                            ? Array.from({ length: 6 }).map((_, i) => (
                                  <div
                                    key={i}
                                    className="aspect-[3/4] w-40 shrink-0 animate-pulse rounded-2xl bg-gray-100 sm:w-44 lg:w-48"
                                />
                              ))
                            : cities.map((city) => <CityCard key={city.id} city={city} />)}
                    </div>
                </div>
            )}
        </section>
    )
}

export default TrendingCities