import { useEffect, useState } from "react"
import { Search, Lock } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import { useAuth } from "@/providers/AuthProvider"
import Loading from "@/components/Loading"
import TripCard, { type Trip } from "./TripCard"
import SegmentedControl from "@/components/common/Segmentedcontrol"
import Button from "@/components/common/Button"

interface TripsTabProps {
  profileUserId: string
}

interface MyInvitation {
  id: string
  trip_id: string
  inviter_full_name: string
  inviter_image_url: string | null
  message: string | null
}

function TripsTab({ profileUserId }: TripsTabProps) {
  const { user: currentUser } = useAuth()
  const isOwnProfile = currentUser?.user_id === profileUserId

  const [subTab, setSubTab] = useState<"trips" | "invites">("trips")

  const [trips, setTrips] = useState<Trip[]>([])
  const [invitations, setInvitations] = useState<MyInvitation[]>([])
  const [loading, setLoading] = useState(true)
  const [acceptingId, setAcceptingId] = useState<string | null>(null)
  const [decliningId, setDecliningId] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const { showToast } = useToast()

  useEffect(() => {
    if (!isOwnProfile) {
      setLoading(false)
      return
    }

    const fetchForTab = async () => {
      try {
        setLoading(true)
        if (subTab === "trips"){
          const res = await customFetch("/trips/")
          setTrips(res.data || [])
        } else{
          const res = await customFetch("/trips/invitations")
          setInvitations(res.data || [])
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Could not fetch trips", "error")
      } finally {
        setLoading(false)
      }
    }

    fetchForTab()
  }, [isOwnProfile, subTab])

  
  const handleAccept = async (invitation: MyInvitation) => {
    try {
      setAcceptingId(invitation.id)
      await customFetch(`/trips/${invitation.trip_id}/accept_invitation`, { method: "POST"})
      setInvitations((current) => current.filter((inv) => inv.id !== invitation.id))
      showToast(`Joined ${invitation.trip_name}!`, "info")
      
    } catch (err){
      showToast(err instanceof Error ? err.message : "Could not accept invitation", "error")
    } finally {
      setAcceptingId(null)
    }
  }

  const handleDecline = async (invitation: MyInvitation) => {
    try{
      setDecliningId(invitation.id)
      await customFetch(`/trips/${invitation.trip_id}/decline_invitation`,{ method: "POST"})
      setInvitations((current) => current.filter((inv) => inv.id !== invitation.id))
      showToast(`decline ${invitation.trip_name}!`, "success")
    } catch (err){
      showToast(err instanceof Error ? err.message : "Could not decline invitation", "error")
    }finally {
      setDecliningId(null)
    }
  }
  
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
      <div className="mb-4">
        {/* <SegmentedControl
          options={[
            { value: "trips", label: "Trips" },
            { value: "invites", label: "Invites" },
          ]}
          value={subTab}
          onChange={(v) => setSubTab(v as "trips" | "invites")}
        /> */}
      </div>

      {loading ? (
        <Loading className="h-40" message={subTab === "trips" ? "Loading trips" : "Loading invitations"} />
      ) : subTab === "trips" ? (
        <>
          {/* <div className="relative mb-4">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search trips..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div> */}
          {trips.filter((t) => t.name.toLowerCase().includes(query.trim().toLowerCase())).length === 0 ? (
            <p className="text-muted-foreground text-sm py-8 text-center">
              {trips.length === 0 ? "No trips yet." : "No trips match your search."}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2 xl:grid-cols-3">
              {trips
                .filter((t) => t.name.toLowerCase().includes(query.trim().toLowerCase()))
                .map((trip) => (
                  <TripCard key={trip.id} trip={trip} className="rounded-sm" />
                ))}
            </div>
          )}
        </>
      ) : invitations.length === 0 ? (
        <p className="text-muted-foreground text-sm py-8 text-center">No pending invitations.</p>
      ) : (
        <div className="space-y-3">
          {invitations.map((inv) => (
            <div key={inv.id} className="flex items-center gap-3 border rounded-lg p-3">
              <img
                src={inv.inviter_image_url || "/default.png"}
                className="w-10 h-10 rounded-full object-cover shrink-0"
                alt={inv.inviter_full_name}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{inv.trip_name}</p>
                <p className="text-xs text-muted-foreground truncate">
                  Invited by {inv.inviter_full_name}
                </p>
              </div>
              <Button
                variant="outline"
                className="bg-white border border-green-600 text-green-700 hover:bg-green-50 focus-visible:ring-green-500"
                shape="pill"
                disabled={acceptingId === inv.id}
                onClick={() => handleAccept(inv)}
              >
                {acceptingId === inv.id ? "Joining..." : "Accept"}
              </Button>
              <Button
                variant="outline"
                className="bg-white border border-red-600 text-red-700 hover:bg-red-50 focus-visible:ring-red-500"
                shape="pill"
                disabled={decliningId === inv.id}
                onClick={() => handleDecline(inv)}
              >
                {decliningId === inv.id ? "declining..." : "Decline"}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TripsTab