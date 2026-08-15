import { ChevronRight } from "lucide-react"
import { Link } from "react-router"

export interface Trip {
  id: string
  name: string
  start_date: string
  end_date: string
  theme_description: string | null
  destination_place_id: string
  created_by: string
  created_at: string
}

interface TripCardProps {
  trip: Trip
}

function formatDateRange(start: string, end: string) {
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }
  const startDate = new Date(start).toLocaleDateString(undefined, opts)
  const endDate = new Date(end).toLocaleDateString(undefined, opts)
  return `${startDate} - ${endDate}`
}

function isUpcoming(startDate: string) {
  return new Date(startDate).getTime() > Date.now()
}

function TripCard({ trip }: TripCardProps) {
  const upcoming = isUpcoming(trip.start_date)

  return (
    <Link
      to={`/trips/${trip.id}`}
      className="group block bg-card rounded-2xl border overflow-hidden
                 hover:border-primary/40 transition-colors"
    >
      <div className="relative w-full h-40 bg-muted">
        <span
          className={`absolute top-3 left-3 px-2.5 py-1 rounded-md text-xs font-semibold text-white ${
            upcoming ? "bg-blue-600" : "bg-gray-500/80"
          }`}
        >
          {upcoming ? "UPCOMING" : "PAST TRIP"}
        </span>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-base truncate">{trip.name}</h3>
          <span className="text-muted-foreground text-sm whitespace-nowrap shrink-0">
            {formatDateRange(trip.start_date, trip.end_date)}
          </span>
        </div>

        {trip.theme_description && (
          <p className="text-muted-foreground text-sm mt-1 line-clamp-2">
            {trip.theme_description}
          </p>
        )}

        <div className="flex items-center justify-end mt-3">
          <ChevronRight
            size={18}
            className="text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all"
          />
        </div>
      </div>
    </Link>
  )
}

export default TripCard