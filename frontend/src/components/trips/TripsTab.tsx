import { useEffect, useState } from "react"
import { Search, Lock } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import { useAuth } from "@/providers/AuthProvider"
import Loading from "@/components/Loading"
import TripCard, { type Trip } from "./TripCard"

interface TripsTabProps {
  profileUserId: string
}

function TripsTab({ profileUserId }: TripsTabProps) {
  const { user: currentUser } = useAuth()
  const isOwnProfile = currentUser?.user_id === profileUserId

  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState("")
  const { showToast } = useToast()

  useEffect(() => {
    if (!isOwnProfile) {
      setLoading(false)
      return
    }

    const fetchTrips = async () => {
      try {
        setLoading(true)
        const res = await customFetch("/trips/")
        setTrips(res.data || [])
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Could not fetch trips", "error")
      } finally {
        setLoading(false)
      }
    }

    fetchTrips()
  }, [isOwnProfile])

  if (!isOwnProfile) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Lock size={32} className="text-muted-foreground mb-3" />
        <p className="text-muted-foreground text-sm">
          This user has made their trips private.
        </p>
      </div>
    )
  }

  if (loading) {
    return <Loading className="h-40" message="Loading trips" />
  }

  const filteredTrips = trips.filter((trip) =>
    trip.name.toLowerCase().includes(query.trim().toLowerCase())
  )

  return (
    <div>
      <div className="relative mb-4">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="text"
          placeholder="Search trips..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-9 pr-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {filteredTrips.length === 0 ? (
        <p className="text-muted-foreground text-sm py-8 text-center">
          {trips.length === 0 ? "No trips yet." : "No trips match your search."}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTrips.map((trip) => (
            <TripCard key={trip.id} trip={trip} />
          ))}
        </div>
      )}
    </div>
  )
}

export default TripsTab