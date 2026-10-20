
import { useEffect, useState } from "react"
import { Search } from "lucide-react"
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
  trip_name: string
  inviter_full_name: string
  inviter_image_url: string | null
  message: string | null
}

interface JoinRequest {
  id: string
  trip_id: string
  trip_name: string
  requester_id: string
  requester_full_name: string
  requester_image_url: string | null
  message: string | null
  status: "pending" | "accepted" | "declined"
  created_at: string
}

type SubTab = "trips" | "invites" | "requests"

function TripsTab({ profileUserId }: TripsTabProps) {
  const { user: currentUser } = useAuth()
  const isOwnProfile = currentUser?.user_id === profileUserId
  const { showToast } = useToast()

  const [subTab, setSubTab] = useState<SubTab>("trips")
  const [trips, setTrips] = useState<Trip[]>([])
  const [invitations, setInvitations] = useState<MyInvitation[]>([])
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [acceptingId, setAcceptingId] = useState<string | null>(null)
  const [decliningId, setDecliningId] = useState<string | null>(null)
  const [query, setQuery] = useState("")

  useEffect(() => {
    const fetchForTab = async () => {
      try {
        setLoading(true)

        if (subTab === "trips") {
          const res = await customFetch(`/trips/user/${profileUserId}`)
          setTrips(res.data || [])
        } else if (isOwnProfile && subTab === "invites") {
          const res = await customFetch("/trips/invitations")
          setInvitations(res.data || [])
        } else if (isOwnProfile && subTab === "requests") {
          const res = await customFetch("/trips/join-requests")
          setJoinRequests(res.data || [])
        }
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
  }, [isOwnProfile, profileUserId, subTab, showToast])

  const handleAccept = async (invitation: MyInvitation) => {
    try {
      setAcceptingId(invitation.id)

      await customFetch(
        `/trips/${invitation.trip_id}/accept_invitation`,
        { method: "POST" }
      )

      setInvitations((current) =>
        current.filter((inv) => inv.id !== invitation.id)
      )
      showToast(`Joined ${invitation.trip_name}!`, "success")
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not accept invitation",
        "error"
      )
    } finally {
      setAcceptingId(null)
    }
  }

  const handleDecline = async (invitation: MyInvitation) => {
    try {
      setDecliningId(invitation.id)

      await customFetch(
        `/trips/${invitation.trip_id}/decline_invitation`,
        { method: "POST" }
      )

      setInvitations((current) =>
        current.filter((inv) => inv.id !== invitation.id)
      )
      showToast(`Declined invitation to ${invitation.trip_name}`, "success")
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not decline invitation",
        "error"
      )
    } finally {
      setDecliningId(null)
    }
  }

  const handleJoinRequest = async (
    request: JoinRequest,
    action: "approve" | "decline"
  ) => {
    const key = `${request.id}-${action}`

    try {
      if (action === "approve") setAcceptingId(key)
      else setDecliningId(key)

      await customFetch(
        `/trips/${request.trip_id}/join-requests/${request.id}/${action}`,
        { method: "POST" }
      )

      setJoinRequests((current) =>
        current.filter((item) => item.id !== request.id)
      )

      showToast(
        action === "approve"
          ? `${request.requester_full_name} joined ${request.trip_name}!`
          : `Request from ${request.requester_full_name} declined`,
        "success"
      )
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : `Could not ${action} join request`,
        "error"
      )
    } finally {
      if (action === "approve") setAcceptingId(null)
      else setDecliningId(null)
    }
  }

  if (loading) {
    return (
      <Loading
        className="h-40"
        message={
          subTab === "trips"
            ? "Loading trips"
            : subTab === "invites"
              ? "Loading invitations"
              : "Loading join requests"
        }
      />
    )
  }

  const filteredTrips = trips.filter((trip) =>
    trip.name.toLowerCase().includes(query.trim().toLowerCase())
  )

  return (
    <div>
      <div className="mb-4">
        {isOwnProfile && (
          <SegmentedControl
            options={[
              { value: "trips", label: "Trips" },
              { value: "invites", label: "Invites" },
              { value: "requests", label: "Join requests" },
            ]}
            value={subTab}
            onChange={(value) => setSubTab(value as SubTab)}
          />
        )}
      </div>

      {subTab === "trips" ? (
        <>
          <div className="relative mb-4">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              placeholder="Search trips..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          {filteredTrips.length === 0 ? (
            <p className="text-muted-foreground text-sm py-8 text-center">
              {trips.length === 0
                ? "No trips yet."
                : "No trips match your search."}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2 xl:grid-cols-3">
              {filteredTrips.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  className="rounded-sm"
                />
              ))}
            </div>
          )}
        </>
      ) : subTab === "invites" ? (
        invitations.length === 0 ? (
          <p className="text-muted-foreground text-sm py-8 text-center">
            No pending invitations.
          </p>
        ) : (
          <div className="space-y-3">
            {invitations.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center gap-3 border rounded-lg p-3"
              >
                <img
                  src={inv.inviter_image_url || "/default.png"}
                  className="w-10 h-10 rounded-full object-cover shrink-0"
                  alt={inv.inviter_full_name}
                />

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {inv.trip_name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    Invited by {inv.inviter_full_name}
                  </p>
                </div>

                <Button
                  variant="outline"
                  shape="pill"
                  disabled={acceptingId === inv.id}
                  onClick={() => handleAccept(inv)}
                >
                  {acceptingId === inv.id ? "Joining..." : "Accept"}
                </Button>

                <Button
                  variant="outline"
                  shape="pill"
                  disabled={decliningId === inv.id}
                  onClick={() => handleDecline(inv)}
                >
                  {decliningId === inv.id ? "Declining..." : "Decline"}
                </Button>
              </div>
            ))}
          </div>
        )
      ) : joinRequests.length === 0 ? (
        <p className="text-muted-foreground text-sm py-8 text-center">
          No pending join requests.
        </p>
      ) : (
        <div className="space-y-3">
          {joinRequests.map((request) => {
            const approving = acceptingId === `${request.id}-approve`
            const declining = decliningId === `${request.id}-decline`

            return (
              <div
                key={request.id}
                className="flex items-center gap-3 border rounded-lg p-3"
              >
                <img
                  src={request.requester_image_url || "/default.png"}
                  className="w-10 h-10 rounded-full object-cover shrink-0"
                  alt={request.requester_full_name}
                />

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {request.requester_full_name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    Wants to join {request.trip_name}
                  </p>
                  {request.message && (
                    <p className="text-sm mt-1 break-words">
                      {request.message}
                    </p>
                  )}
                </div>

                <Button
                  variant="outline"
                  shape="pill"
                  disabled={approving || declining}
                  onClick={() => handleJoinRequest(request, "approve")}
                >
                  {approving ? "Approving..." : "Approve"}
                </Button>

                <Button
                  variant="outline"
                  shape="pill"
                  disabled={approving || declining}
                  onClick={() => handleJoinRequest(request, "decline")}
                >
                  {declining ? "Declining..." : "Decline"}
                </Button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default TripsTab
