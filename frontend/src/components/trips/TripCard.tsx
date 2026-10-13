import { ChevronRight } from "lucide-react"
import { Link } from "react-router"
import { formatDateRange } from "@/lib/utils"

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
  destination_city_id: string
  created_by: string
  created_at: string
  city: CityRead
}

interface TripCardProps {
  trip: Trip
}


function isUpcoming(startDate: string) {
  return new Date(startDate).getTime() > Date.now()
}

function TripCard({ trip }: TripCardProps) {
  const upcoming = isUpcoming(trip.start_date)
  const coverImage = trip.city.images?.[0] || "https://images.unsplash.com/photo-1528360983277-13d401cdc186"

  return (
    <Link
      to={`/trips/${trip.id}`}
      className="group block bg-white rounded-2xl border overflow-hidden
                 hover:border-primary/40 transition-colors"
    >
      <div className="relative w-full h-40 bg-muted">
        <img src={coverImage} alt="Japan" className="w-full h-full object-cover" />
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