import { Link } from "react-router"
import { Calendar, MapPin, Users } from "lucide-react"
import { formatDateRange } from "@/lib/utils"


interface CityRead {
    id: string
    name: string | null
    country: string | null
    category: string | null
    images: string[]
}


export interface TripFeedItem {
  id: string
  name: string
  start_date: string
  end_date: string
  theme_description: string | null
  destination_city_id: string
  city: CityRead
  created_at: string
  created_by: string
  member_count: number
  creator_full_name: string
  creator_image_url: string | null
  member_avatars: (string | null)[]
}

interface TripFeedCardProps {
  trip: TripFeedItem
}

function isUpcoming(startDate: string) {
  return new Date(startDate).getTime() > Date.now()
}

function timeAgo(dateStr: string) {
  const diffMs = Date.now() - new Date(dateStr).getTime()
  const hours = Math.floor(diffMs / (1000 * 60 * 60))
  if (hours < 1) return "just now"
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d`
  return new Date(dateStr).toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

function TripFeedCard({ trip }: TripFeedCardProps) {
  const upcoming = isUpcoming(trip.start_date)
  const visibleAvatars = trip.member_avatars.slice(0, 4)
  const extraCount = trip.member_count - visibleAvatars.length

  const coverImage = trip.city.images?.[0] || "https://images.unsplash.com/photo-1528360983277-13d401cdc186"

  return (
    <article className="bg-white border-b w-full overflow-hidden">
      {/* Post header — creator identity, like a tweet/post author row */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <Link to={`/profile/${trip.created_by}`} className="flex items-center gap-3 group/creator min-w-0">
          <div className="w-11 h-11 rounded-full overflow-hidden bg-accent shrink-0">
            <img
              src={trip.creator_image_url || "/default.png"}
              className="w-full h-full object-cover"
              alt={trip.creator_full_name}
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate group-hover/creator:text-[var(--accent-deep)] transition-colors">
              {trip.creator_full_name}
            </p>
            <p className="text-xs text-muted-foreground">
              created a trip · {timeAgo(trip.created_at)}
            </p>
          </div>
        </Link>

        <span
          className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold text-white ${
            upcoming ? "bg-[var(--accent-deep)]" : "bg-gray-400"
          }`}
        >
          {upcoming ? "UPCOMING" : "PAST TRIP"}
        </span>
      </div>

      {/* Trip name + meta — above the image, like a post caption */}
      <Link to={`/trips/${trip.id}`} className="block group">
        <div className="px-4 pb-3">
          <h3 className="text-lg font-bold group-hover:text-[var(--accent-deep)] transition-colors">
            {trip.name}
          </h3>

          {trip.theme_description && (
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
              {trip.theme_description}
            </p>
          )}

          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar size={13} />
              {formatDateRange(trip.start_date, trip.end_date)}
            </span>
            <span className="flex items-center gap-1">
              <MapPin size={13} />
              {trip.city.name}
            </span>
          </div>
        </div>

        {/* Full-width image, like a post photo */}
        <div className="bg-white relative w-full aspect-[16/10] bg-muted">
          <img
            src={coverImage}
            alt={trip.city.name ?? ""}
            className=" w-full h-full p-3 object-cover rounded-4xl"
          />
        </div>

        {/* Footer — member stack, like a like/comment bar */}
        <div className="flex items-center justify-between pt-0 px-4 py-3.5">
          <div className="flex items-center">
            {visibleAvatars.map((url, index) => (
              <div
                key={index}
                className={`w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-accent ${
                  index > 0 ? "-ml-2.5" : ""
                }`}
              >
                <img src={url || "/default.png"} className="w-full h-full object-cover" alt="" />
              </div>
            ))}
            {extraCount > 0 && (
              <div className="-ml-2.5 w-8 h-8 rounded-full border-2 border-white bg-[var(--tint)] text-[var(--accent-deep)] flex items-center justify-center text-[11px] font-semibold">
                +{extraCount}
              </div>
            )}
          </div>

          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Users size={14} />
            {trip.member_count} {trip.member_count === 1 ? "traveler" : "travelers"}
          </span>
        </div>
      </Link>
    </article>
  )
}

export default TripFeedCard