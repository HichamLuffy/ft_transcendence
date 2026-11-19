import { useEffect, useMemo, useState } from "react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import { useAuth } from "@/providers/AuthProvider"
import Loading from "@/components/common/Loading"
import TripCard, { type Trip } from "./TripCard"
import { EmptyState } from "../common/EmptyState"
import { PlaneTakeoff, SearchX } from "lucide-react"

interface TripsTabProps {
  profileUserId: string
}

type FilterKey = "all" | "upcoming" | "ended"

const getStatus = (trip: Trip): "upcoming" | "ongoing" | "ended" => {
  const now = new Date()
  const start = new Date(trip.start_date)
  const end = new Date(trip.end_date)
  end.setHours(23, 59, 59, 999) // the end date itself still counts as ongoing
  if (end < now) return "ended"
  if (start > now) return "upcoming"
  return "ongoing"
}

const FILTERS: {
  key: FilterKey
  label: string
  match: (trip: Trip) => boolean
}[] = [
  { key: "all", label: "All", match: () => true },
  { key: "upcoming", label: "Upcoming", match: (t) => getStatus(t) === "upcoming" },
  { key: "ended", label: "Ended", match: (t) => getStatus(t) === "ended" },
]

function TripsTab({ profileUserId }: TripsTabProps) {
  const { user: currentUser } = useAuth()
  const isOwnProfile = currentUser?.user_id === profileUserId
  const { showToast } = useToast()
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterKey>("all")

  useEffect(() => {
    const fetchForTab = async () => {
      try {
        setLoading(true)
        const res = await customFetch(`/trips/user/${profileUserId}`)
        setTrips(res.data || [])
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Could not fetch trips",
          "error"
        )
      } finally {
        setLoading(false)
      }
    }
    fetchForTab()
  }, [isOwnProfile, profileUserId, showToast])

  // Count every filter once, before the user clicks anything
  const counts = useMemo(() => {
    const result = {} as Record<FilterKey, number>
    for (const f of FILTERS) result[f.key] = trips.filter(f.match).length
    return result
  }, [trips])

  const filteredTrips = useMemo(() => {
    const active = FILTERS.find((f) => f.key === filter) ?? FILTERS[0]
    return trips.filter(active.match)
  }, [trips, filter])

  if (loading) {
    return <Loading className="h-40" />
  }

  if (trips.length === 0) {
    return (
      <EmptyState
        title="No trips yet."
        message="You haven't planned any trips yet. Start planning your next getaway!"
        icon={PlaneTakeoff}
      />
    )
  }

  return (
    <div className="space-y-4">
      {/* Filter chips */}
      <div
        role="tablist"
        aria-label="Filter trips"
        className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]"
      >
        {FILTERS.map((f) => {
          const active = filter === f.key
          const count = counts[f.key]
          const empty = count === 0 && f.key !== "all"

          return (
            <button
              key={f.key}
              role="tab"
              aria-selected={active}
              disabled={empty}
              onClick={() => setFilter(f.key)}
              className={[
                "flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50",
                empty ? "cursor-not-allowed opacity-40 hover:bg-white" : "",
              ].join(" ")}
            >
              {f.label}
              <span
                className={[
                  "min-w-5 rounded-full px-1.5 text-center text-xs tabular-nums",
                  active ? "bg-primary/15 text-primary" : "bg-gray-100 text-gray-500",
                ].join(" ")}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Results */}
      {filteredTrips.length === 0 ? (
        <EmptyState
          title="No trips match this filter."
          message="Try another filter to see more trips."
          icon={SearchX}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
          {filteredTrips.map((trip) => (
            <TripCard key={trip.id} trip={trip} className="rounded-2xl" />
          ))}
        </div>
      )}
    </div>
  )
}

export default TripsTab