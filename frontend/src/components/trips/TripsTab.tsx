
import { useEffect, useState } from "react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import { useAuth } from "@/providers/AuthProvider"
import Loading from "@/components/Loading"
import TripCard, { type Trip } from "./TripCard"
import { EmptyState } from "../common/EmptyState"
import { PlaneTakeoff } from "lucide-react"

interface TripsTabProps {
  profileUserId: string
}

function TripsTab({ profileUserId }: TripsTabProps) {
  const { user: currentUser } = useAuth()
  const isOwnProfile = currentUser?.user_id === profileUserId
  const { showToast } = useToast()
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)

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




  if (loading) {
    return (
      <Loading
        className="h-40"
      />
    )
  }



  return (
    <div>
        <>
          {trips.length === 0 ? (
            <EmptyState title="No trips yet." message="You haven't planned any trips yet. Start planning your next getaway!" icon={PlaneTakeoff}/>
            // <p className="py-8 text-center text-sm text-gray-500">
            //   {trips.length === 0
            //     ? "No trips yet."
            //     : "No trips match your search."}
            // </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
              {trips.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  className="rounded-2xl"
                />
              ))}
            </div>
          )}
        </>
    </div>
  )
}

export default TripsTab
