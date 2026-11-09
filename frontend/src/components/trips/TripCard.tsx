import { Link } from "react-router"
import { Lock } from "lucide-react"
import { cn, formatDateRange } from "@/lib/utils"

interface CityRead {
  id: string
  name: string | null
  country: string | null
  category: string | null
  images: string[]
}

export interface Trip {
  id: string
  name: string
  start_date: string
  end_date: string
  theme_description: string | null
  is_public?: boolean
  destination_city_id: string
  created_by: string
  created_at: string
  city: CityRead
}

interface TripCardProps {
  trip: Trip
  className?: string
}

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1528360983277-13d401cdc186"
const DAY_MS = 86_400_000

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()

function getStatus(start: string, end: string) {
  const today = startOfDay(new Date())
  const s = startOfDay(new Date(start))
  const e = startOfDay(new Date(end))

  if (Number.isNaN(s) || Number.isNaN(e)) {
    return { label: "", state: "invalid" }
  }

  if (today < s) {
    const days = Math.round((s - today) / DAY_MS)
    return {
      label: days === 1 ? "Tomorrow" : `In ${days} days`,
      state: "upcoming",
    }
  }

  if (today <= e) {
    return { label: "Ongoing", state: "ongoing" }
  }

  return { label: "Ended", state: "past" }
}

function getNights(start: string, end: string) {
  const n = Math.round((startOfDay(new Date(end)) - startOfDay(new Date(start))) / DAY_MS)
  return n > 0 ? `${n} ${n === 1 ? "night" : "nights"}` : null
}

function TripCard({ trip, className }: TripCardProps) {
  if (
    !trip?.id ||
    !trip.start_date ||
    !trip.end_date ||
    Number.isNaN(new Date(trip.start_date).getTime()) ||
    Number.isNaN(new Date(trip.end_date).getTime())
  ) {
    return null
  }
  const city = trip.city
  const status = getStatus(trip.start_date, trip.end_date)
  const nights = getNights(trip.start_date, trip.end_date)
  const isPrivate = trip.is_public === false
  const location = [city?.name, city?.country]
    .filter(Boolean)
    .join(", ")

  return (
    <Link
      to={`/trips/${trip.id}`}
      className={cn(
        "flex h-full flex-col overflow-hidden border border-gray-300 bg-white transition-colors hover:border-foreground/30 rounded-xl",
        className
      )}
    >
      <div className="relative">

        <img
          src={city?.images?.[0] || FALLBACK_IMAGE}
          alt={location || trip.name}
          loading="lazy"
          className="aspect-[16/10] w-full object-cover rounded-2xl p-1"
        />
        {isPrivate && (
            <span
              title="Private trip: only members can see it"
              aria-label="Private trip"
              className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-sm"
            >
              <Lock className="size-3" aria-hidden="true" />
              Private
            </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3.5 pt-1">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="min-w-0 truncate font-medium">{trip.name}</h3>
          <span
            className={`shrink-0 text-xs ${
              status.state === "ongoing"
                ? "font-medium text-primary"
                : "text-muted-foreground"
            }`}
          >
            {status.label}
          </span>
        </div>

        <p className="mt-0.5 truncate text-sm text-muted-foreground">
          {location || "No destination"}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t pt-2.5 text-xs text-muted-foreground mt-3">
          <span className="min-w-0 truncate">
            {formatDateRange(trip.start_date, trip.end_date)}
          </span>
          {nights && <span className="shrink-0">{nights}</span>}
        </div>
      </div>
    </Link>
  )
}

export default TripCard