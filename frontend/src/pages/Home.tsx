import { useCallback, useEffect, useState } from "react"
import { TrendingUp, Users } from "lucide-react"
import { useAuth } from "@/providers/AuthProvider"
import { useToast } from "@/providers/ToastProvider"
import { customFetch } from "@/lib/utils"
import Loading from "@/components/Loading"
import TripCard, { type Trip } from "@/components/trips/TripCard"
import CurrentTripCard, { type CurrentTripData } from "@/components/trips/CurrentTripCard"
import PendingUserRow from "@/components/common/PendingUserRow"   // <- adjust to your real path


interface MyInvitation {
  id: string
  trip_id: string
  trip_name: string
  inviter_id: string
  inviter_full_name: string
  inviter_image_url: string | null
}

interface JoinRequest {
  id: string
  trip_id: string
  trip_name: string
  requester_id: string
  requester_full_name: string
  requester_image_url: string | null
}

function Home() {
  const { user } = useAuth()
  const { showToast } = useToast()

  const [currentTrip, setCurrentTrip] = useState<CurrentTripData | null>(null)
  const [upcomingTrip, setUpcomingTrip] = useState<Trip | null>(null)
  const [invitations, setInvitations] = useState<MyInvitation[]>([])
  const [requests, setRequests] = useState<JoinRequest[]>([])

  const [loading, setLoading] = useState(true)
  const [busyKey, setBusyKey] = useState<string | null>(null)

  const loadAll = useCallback(async () => {
    // allSettled: if one request fails, the others still show
    const [current, upcoming, invites, joinReqs] = await Promise.allSettled([
      customFetch("/trips/current"),
      customFetch("/trips/upcoming"),
      customFetch("/trips/invitations"),
      customFetch("/trips/join-requests"),
    ])
    setCurrentTrip(current.status === "fulfilled" ? current.value.data ?? null : null)
    setUpcomingTrip(upcoming.status === "fulfilled" ? upcoming.value.data ?? null : null)
    setInvitations(invites.status === "fulfilled" ? invites.value.data ?? [] : [])
    setRequests(joinReqs.status === "fulfilled" ? joinReqs.value.data ?? [] : [])
  }, [])

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    loadAll().finally(() => setLoading(false))
  }, [user, loadAll])

  // one helper for all four buttons
  const runAction = async (key: string, path: string, okMessage: string) => {
    setBusyKey(key)
    try {
      await customFetch(path, { method: "POST" })
      showToast(okMessage, "success")
      await loadAll()   // accepting can change current/upcoming trip too
    } catch (err) {
      // e.g. "these dates overlap with your trip ..."
      showToast(err instanceof Error ? err.message : "Something went wrong", "error")
    } finally {
      setBusyKey(null)
    }
  }

  if (loading) {
    return <Loading className="h-40" message="Loading your home" />
  }

  const pendingCount = invitations.length + requests.length
  // a trip starting today is both current and upcoming: show it once
  const showUpcoming = upcomingTrip && upcomingTrip.id !== currentTrip?.id

  return (
    <div className="p-3 lg:p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-black">Home</h1>
        <p className="text-gray-500">
          Good to see you, {user?.full_name} — your next adventure is getting closer.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* LEFT: main column */}
        <div className="space-y-6 lg:col-span-2">
          {currentTrip && <CurrentTripCard trip={currentTrip} />}

          

          {/* Trending cities: empty state for now */}
          <section className="rounded-3xl border bg-white p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
              Trending cities
            </p>
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <TrendingUp size={28} className="text-gray-300" />
              <p className="font-medium text-gray-700">Nothing trending yet</p>
              <p className="text-sm text-gray-500">Popular destinations will show up here soon.</p>
            </div>
          </section>
        </div>

        {/* RIGHT: side column */}
        <aside className="space-y-6">
          {showUpcoming && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
                Upcoming trip
              </p>
              <TripCard key={upcomingTrip.id} trip={upcomingTrip} />
            </div>
          )}
          <section className="rounded-3xl border bg-white p-5">
            <div className="mb-4 flex items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
                Invites &amp; requests
              </p>
              {pendingCount > 0 && (
                <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">
                  {pendingCount}
                </span>
              )}
            </div>

            {pendingCount === 0 ? (
              <p className="py-6 text-center text-sm text-gray-500">
                You're all caught up. No pending invites or requests.
              </p>
            ) : (
              <div className="space-y-1">
                {invitations.map((inv) => (
                  <PendingUserRow
                    key={`inv-${inv.id}`}
                    userId={inv.inviter_id}
                    fullName={inv.inviter_full_name}
                    imageUrl={inv.inviter_image_url}
                    subtitle={`Invited you to join ${inv.trip_name}`}
                    busy={busyKey === `inv-${inv.id}`}
                    onAccept={() =>
                      runAction(`inv-${inv.id}`, `/trips/${inv.trip_id}/accept_invitation`, "Invitation accepted")
                    }
                    onDecline={() =>
                      runAction(`inv-${inv.id}`, `/trips/${inv.trip_id}/decline_invitation`, "Invitation declined")
                    }
                  />
                ))}

                {requests.map((req) => (
                  <PendingUserRow
                    key={`req-${req.id}`}
                    userId={req.requester_id}
                    fullName={req.requester_full_name}
                    imageUrl={req.requester_image_url}
                    subtitle={`Requested to join ${req.trip_name}`}
                    busy={busyKey === `req-${req.id}`}
                    onAccept={() =>
                      runAction(`req-${req.id}`, `/trips/${req.trip_id}/join-requests/${req.id}/approve`, "Request approved")
                    }
                    onDecline={() =>
                      runAction(`req-${req.id}`, `/trips/${req.trip_id}/join-requests/${req.id}/decline`, "Request declined")
                    }
                  />
                ))}
              </div>
            )}
          </section>

          {/* Friends on the move: empty state for now */}
          <section className="rounded-3xl border bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
              Friends on the move
            </p>
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <Users size={26} className="text-gray-300" />
              <p className="font-medium text-gray-700">No one is traveling right now</p>
              <p className="text-sm text-gray-500">Friends who are on a trip will appear here.</p>
            </div>
          </section>

          <div className="flex justify-center gap-5 text-xs text-gray-400">
            <a href="#" className="hover:text-gray-600">Privacy</a>
            <a href="#" className="hover:text-gray-600">Terms</a>
            <a href="#" className="hover:text-gray-600">Guidelines</a>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default Home