import { useCallback, useEffect, useState, type ElementType, type ReactNode } from "react"
import { Link } from "react-router"
import {
  MapPin,
  MessageCircle,
  Compass,
  Mail,
  Users,
  CheckCircle2,
  Send,
  X,
} from "lucide-react"
import { useAuth } from "@/providers/AuthProvider"
import { useToast } from "@/providers/ToastProvider"
import { customFetch } from "@/lib/utils"
import Loading from "@/components/Loading"
import TripCard, { type Trip } from "@/components/trips/TripCard"
import CurrentTripCard, {
  type CurrentTripData,
  tripDayInfo,
  toDate,
  daysBetween,
} from "@/components/trips/CurrentTripCard"
import TripsToYourDestination, {
  type SameDestinationTrips,
} from "@/components/trips/TripsToYourDestination"
import PendingUserRow from "@/components/common/PendingUserRow"

/* ---------- types ---------- */
type SentStatus = "pending" | "declined" | "accepted"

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

interface SentInvitation {
  id: string
  trip_id: string
  trip_name: string
  invitee_id: string
  invitee_full_name: string
  invitee_image_url: string | null
  status: SentStatus
}

interface SentRequest {
  id: string
  trip_id: string
  trip_name: string
  status: SentStatus
}

interface FriendTraveler {
  user_id: string
  full_name: string
  image_url: string | null
  trip_id: string
  trip_end_date: string
  city_id: string
  city_name: string | null
  country: string | null
  conversation_id: string | null
}

const shortDate = (s: string) =>
  toDate(s).toLocaleDateString("en-US", { month: "short", day: "numeric" })

/* ---------- small pieces ---------- */
function StatTile({ icon: Icon, value, label }: { icon: ElementType; value: string; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border bg-white p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--tint)] text-[var(--accent-deep)]">
        <Icon size={19} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-lg font-bold leading-tight text-gray-900">{value}</p>
        <p className="truncate text-xs text-gray-500">{label}</p>
      </div>
    </div>
  )
}

// no count badge here: the count lives in the tiles at the top
function SectionCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border bg-white p-5">
      <h2 className="mb-3 text-base font-bold text-gray-900">{title}</h2>
      {children}
    </section>
  )
}

function EmptyState({ icon: Icon, title, text }: { icon: ElementType; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-6 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--accent-deep)]">
        <Icon size={20} />
      </div>
      <p className="text-sm font-semibold text-gray-900">{title}</p>
      <p className="max-w-[240px] text-xs text-gray-500">{text}</p>
    </div>
  )
}

const STATUS_STYLE: Record<SentStatus, { label: string; cls: string }> = {
  pending: { label: "Pending", cls: "bg-amber-500/10 text-amber-700" },
  declined: { label: "Declined", cls: "bg-rose-500/10 text-rose-700" },
  accepted: { label: "Accepted", cls: "bg-teal-500/10 text-teal-700" },
}

function SentRow({
  to,
  imageUrl,
  title,
  subtitle,
  status,
  busy,
  onCancel,
}: {
  to: string
  imageUrl?: string | null
  title: string
  subtitle: string
  status: SentStatus
  busy?: boolean
  onCancel?: () => void
}) {
  const s = STATUS_STYLE[status]
  return (
    <div className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-[var(--tint)]">
      <Link to={to} className="flex min-w-0 flex-1 items-center gap-3">
        {imageUrl !== undefined ? (
          <img
            src={imageUrl || "/default.png"}
            alt={title}
            className="h-9 w-9 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--accent-deep)]">
            <Send size={15} />
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-gray-900">{title}</p>
          <p className="truncate text-xs text-gray-500">{subtitle}</p>
        </div>
      </Link>

      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${s.cls}`}>
        {s.label}
      </span>

      {status === "pending" && onCancel && (
        <button
          type="button"
          title="Cancel"
          aria-label={`Cancel ${title}`}
          disabled={busy}
          onClick={onCancel}
          className="shrink-0 rounded-full p-1.5 text-gray-400 transition-colors hover:bg-rose-500/10 hover:text-rose-700 disabled:opacity-50"
        >
          <X size={16} />
        </button>
      )}
    </div>
  )
}

/* ---------- page ---------- */
function Home() {
  const { user } = useAuth()
  const { showToast } = useToast()

  const [currentTrip, setCurrentTrip] = useState<CurrentTripData | null>(null)
  const [upcomingTrip, setUpcomingTrip] = useState<Trip | null>(null)
  const [invitations, setInvitations] = useState<MyInvitation[]>([])
  const [requests, setRequests] = useState<JoinRequest[]>([])
  const [sentInvitations, setSentInvitations] = useState<SentInvitation[]>([])
  const [sentRequests, setSentRequests] = useState<SentRequest[]>([])
  const [friendsTraveling, setFriendsTraveling] = useState<FriendTraveler[]>([])
  const [completedCount, setCompletedCount] = useState<number | null>(null)
  const [sameDestination, setSameDestination] = useState<SameDestinationTrips | null>(null)

  const [loading, setLoading] = useState(true)
  const [busyKey, setBusyKey] = useState<string | null>(null)

  const loadAll = useCallback(async () => {
    // allSettled: if one request fails, the others still show
    const [current, upcoming, invites, joinReqs, friends, sentInv, sentReq, completed, same] =
      await Promise.allSettled([
        customFetch("/trips/current"),
        customFetch("/trips/upcoming"),
        customFetch("/trips/invitations"),
        customFetch("/trips/join-requests"),
        customFetch("/trips/friends-on-the-move"),
        customFetch("/trips/sent-invitations"),
        customFetch("/trips/my-join-requests"),
        customFetch("/trips/completed-count"),
        customFetch("/trips/same-destination"),
      ])

    setCurrentTrip(current.status === "fulfilled" ? current.value.data ?? null : null)
    setUpcomingTrip(upcoming.status === "fulfilled" ? upcoming.value.data ?? null : null)
    setInvitations(invites.status === "fulfilled" ? invites.value.data ?? [] : [])
    setRequests(joinReqs.status === "fulfilled" ? joinReqs.value.data ?? [] : [])
    setFriendsTraveling(friends.status === "fulfilled" ? friends.value.data ?? [] : [])
    setSentInvitations(sentInv.status === "fulfilled" ? sentInv.value.data ?? [] : [])
    setSentRequests(sentReq.status === "fulfilled" ? sentReq.value.data ?? [] : [])
    setCompletedCount(completed.status === "fulfilled" ? completed.value.data ?? 0 : null)
    setSameDestination(same.status === "fulfilled" ? same.value.data ?? null : null)
  }, [])

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    loadAll().finally(() => setLoading(false))
  }, [user, loadAll])

  const runAction = async (
    key: string,
    path: string,
    okMessage: string,
    method: "POST" | "DELETE" = "POST",
  ) => {
    setBusyKey(key)
    try {
      await customFetch(path, { method })
      showToast(okMessage, "success")
      await loadAll() // accepting can change current/upcoming trip too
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

  const pendingCount = invitations.length + requests.length // needs MY reply
  const sentCount = sentInvitations.length + sentRequests.length
  const bothGroups = pendingCount > 0 && sentCount > 0

  // a trip starting today is both current and upcoming: show it once
  const showUpcoming = upcomingTrip && upcomingTrip.id !== currentTrip?.id

  // friends who are on MY trip go last, with a badge
  const friends = [...friendsTraveling].sort(
    (a, b) => Number(a.trip_id === currentTrip?.id) - Number(b.trip_id === currentTrip?.id),
  )

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const untilNext = showUpcoming ? daysBetween(today, toDate(upcomingTrip.start_date)) : null
  const untilText =
    untilNext === null
      ? null
      : untilNext <= 0
        ? "today"
        : untilNext === 1
          ? "tomorrow"
          : `in ${untilNext} days`

  const dayInfo = currentTrip ? tripDayInfo(currentTrip.start_date, currentTrip.end_date) : null
  const sameTotal = sameDestination
    ? sameDestination.ongoing_count + sameDestination.upcoming_count
    : 0

  // contextual subtitle
  let subtitle = "Where to next?"
  if (dayInfo && currentTrip) {
    subtitle = `You're on day ${dayInfo.dayNumber} of ${dayInfo.totalDays} in ${currentTrip.name}.`
  } else if (showUpcoming && untilText) {
    subtitle = `${upcomingTrip.name} starts ${untilText}.`
  }

  return (
    <div className="p-3 lg:p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-black text-gray-900">Home</h1>
        <p className="text-gray-500">{subtitle}</p>
      </div>

      {/* Summary tiles */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(210px,1fr))]">
        <StatTile
          icon={CheckCircle2}
          value={String(completedCount ?? 0)}
          label={completedCount === 1 ? "Trip completed" : "Trips completed"}
        />
        
          <StatTile
            icon={MapPin}
            value={String(sameTotal)}
            label="Trips to your destination"
          />
        
        <StatTile
          icon={Mail}
          value={String(pendingCount)}
          label={pendingCount === 1 ? "Invite or request" : "Invites & requests"}
        />
        <StatTile
          icon={Users}
          value={String(friendsTraveling.length)}
          label={friendsTraveling.length === 1 ? "Friend traveling" : "Friends traveling"}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* MAIN COLUMN */}
        <div className="space-y-6 lg:col-span-2">
          {currentTrip ? (
            <CurrentTripCard trip={currentTrip} />
          ) : (
            <section className="flex flex-col items-center gap-3 rounded-3xl border bg-white px-6 py-14 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--accent-deep)]">
                <Compass size={28} />
              </div>
              <h2 className="text-lg font-bold text-gray-900">You're not traveling right now</h2>
              <p className="max-w-sm text-sm text-gray-500">
                Plan a new trip, or browse public trips and ask to join one.
              </p>
              {/* TODO: change to your real route */}
              <Link
                to="/search"
                className="mt-1 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
              >
                Explore trips
              </Link>
            </section>
          )}

          

          {/* hidden completely when there is nothing to show */}
          {sameDestination && sameTotal > 0 && <TripsToYourDestination data={sameDestination} />}
        </div>

        {/* SIDE COLUMN */}
        <aside className="space-y-6">
          {showUpcoming && (
            <div>
              <h2 className="mb-2 text-base font-bold text-gray-900">Upcoming trip</h2>
              <TripCard key={upcomingTrip.id} trip={upcomingTrip} />
            </div>
          )}
          <SectionCard title="Invites & requests">
            {pendingCount === 0 && sentCount === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="You're all caught up"
                text="Invites and join requests, sent or received, will show up here."
              />
            ) : (
              <div className="space-y-4">
                {pendingCount > 0 && (
                  <div className="space-y-1">
                    {bothGroups && (
                      <p className="mb-1 text-xs font-semibold text-gray-500">Waiting for you</p>
                    )}

                    {invitations.map((inv) => (
                      <PendingUserRow
                        key={`inv-${inv.id}`}
                        userId={inv.inviter_id}
                        fullName={inv.inviter_full_name}
                        imageUrl={inv.inviter_image_url}
                        subtitle={`Invited you to join ${inv.trip_name}`}
                        busy={busyKey === `inv-${inv.id}`}
                        onAccept={() =>
                          runAction(
                            `inv-${inv.id}`,
                            `/trips/${inv.trip_id}/accept_invitation`,
                            "Invitation accepted",
                          )
                        }
                        onDecline={() =>
                          runAction(
                            `inv-${inv.id}`,
                            `/trips/${inv.trip_id}/decline_invitation`,
                            "Invitation declined",
                          )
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
                          runAction(
                            `req-${req.id}`,
                            `/trips/${req.trip_id}/join-requests/${req.id}/approve`,
                            "Request approved",
                          )
                        }
                        onDecline={() =>
                          runAction(
                            `req-${req.id}`,
                            `/trips/${req.trip_id}/join-requests/${req.id}/decline`,
                            "Request declined",
                          )
                        }
                      />
                    ))}
                  </div>
                )}

                {sentCount > 0 && (
                  <div className="space-y-1">
                    {bothGroups && (
                      <p className="mb-1 text-xs font-semibold text-gray-500">Sent by you</p>
                    )}

                    {sentRequests.map((r) => (
                      <SentRow
                        key={`sreq-${r.id}`}
                        to={`/trips/${r.trip_id}`}
                        title={r.trip_name}
                        subtitle="Your request to join"
                        status={r.status}
                        busy={busyKey === `sreq-${r.id}`}
                        onCancel={() =>
                          runAction(
                            `sreq-${r.id}`,
                            `/trips/${r.trip_id}/join-requests/${r.id}`,
                            "Request cancelled",
                            "DELETE",
                          )
                        }
                      />
                    ))}

                    {sentInvitations.map((inv) => (
                      <SentRow
                        key={`sinv-${inv.id}`}
                        to={`/profile/${inv.invitee_id}`}
                        imageUrl={inv.invitee_image_url}
                        title={inv.invitee_full_name}
                        subtitle={`Invited to ${inv.trip_name}`}
                        status={inv.status}
                        busy={busyKey === `sinv-${inv.id}`}
                        onCancel={() =>
                          runAction(
                            `sinv-${inv.id}`,
                            `/trips/${inv.trip_id}/invitations/${inv.id}`,
                            "Invitation cancelled",
                            "DELETE",
                          )
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </SectionCard>

          <SectionCard title="Friends on the move">
            {friends.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No one is traveling right now"
                text="Friends who are on a public trip will appear here."
              />
            ) : (
              <div className="space-y-1">
                {friends.map((f) => {
                  const withYou = f.trip_id === currentTrip?.id
                  return (
                    <div
                      key={f.user_id}
                      className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-[var(--tint)]"
                    >
                      <Link to={`/profile/${f.user_id}`} className="shrink-0">
                        <img
                          src={f.image_url || "/default.png"}
                          alt={f.full_name}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/profile/${f.user_id}`}
                            className="truncate text-sm font-semibold text-gray-900 hover:underline"
                          >
                            {f.full_name}
                          </Link>
                          {withYou && (
                            <span className="shrink-0 rounded-full bg-[var(--tint)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-deep)]">
                              On your trip
                            </span>
                          )}
                        </div>
                        <p className="flex items-center gap-1 truncate text-xs text-gray-500">
                          <MapPin size={12} className="shrink-0" />
                          <Link
                            to={`/places/id/${f.city_id}`}
                            className="truncate hover:text-[var(--accent-deep)] hover:underline"
                          >
                            {f.city_name}
                            {f.country ? `, ${f.country}` : ""}
                          </Link>
                          <span className="shrink-0 text-gray-400">
                            · until {shortDate(f.trip_end_date)}
                          </span>
                        </p>
                      </div>

                      {f.conversation_id && (
                        <Link
                          to={`/messages/${f.conversation_id}`}
                          title={`Message ${f.full_name}`}
                          className="shrink-0 rounded-full p-2 text-gray-400 hover:bg-white hover:text-[var(--accent-deep)]"
                        >
                          <MessageCircle size={18} />
                        </Link>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </SectionCard>
        </aside>
      </div>
    </div>
  )
}

export default Home