import { useEffect, useState } from "react"
import { useParams, Navigate, useNavigate } from "react-router"
import { UserPlus, MessageCircle, Calendar, MapPin, Settings, Check } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import Loading from "@/components/common/Loading"
import Button from "@/components/common/Button"
import { formatDateRange } from "@/lib/utils"
import { Link } from "react-router"
import InviteMemberModal from '@/components/trips/InviteMemberModal'
import TripSettingsModal from "@/components/trips/Tripsettingsmodal"
import { useAuth } from "@/providers/AuthProvider"
import TripActivities from "@/components/trips/activities/TripActivities"
import TripMemories from "@/components/trips/memories/TripMemories"
import PendingRequests from "@/components/trips/PendingRequests"
import CloneTripForm from "@/components/trips/CloneTripForm"
import SharedBucketList from "@/components/trips/sharedbucketlist/SharedBucketList"
import { TripThemeCard, PlanningProgressCard, MobileTripSummary } from "@/components/trips/TripOverviewCards"
import { LIMITS } from "@/lib/tripRules"
import RequestJoinModal from "@/components/trips/RequestJoinModal"


interface TripMember {
    user_id: string
    role: "creator" | "organizer" | "member"
    joined_at: string
    full_name: string
    image_url: string | null
    conversation_id?: string | null
    last_seen?: string | null
}

interface CityRead {
    id: string
    name: string | null
    country: string | null
    images: string[]
}

interface MyTripInvitation {
    id: string
    trip_id: string
    message: string | null
    inviter_full_name?: string 
}

interface TripDetail {
    id: string
    name: string
    start_date: string
    end_date: string
    theme_description: string | null
    destination_city_id: string
    conversation_id: string | null
    city: CityRead
    members: TripMember[]
    is_public: boolean
}

interface TripPublicView {
    id: string
    name: string
    start_date: string
    end_date: string
    theme_description: string | null
    member_count: number
    members: TripMember[]
    destination_city_id: string
    city: CityRead
    is_public: boolean
}

interface TripInvitationRead {
    id: string
    trip_id: string
    inviter_id: string
    invitee_id: string
    message: string | null
    status: "pending"
    invitee_full_name: string
    invitee_image_url: string | null
}

const ROLE_TEXT: Record<TripMember["role"], string> = {
    creator: "text-indigo-700",
    organizer: "text-teal-700",
    member: "text-blue-700",
}

const ONLINE_THRESHOLD_MS = 5 * 60 * 1000

// Backend datetimes may come without a timezone; treat them as UTC.
function parseLastSeen(value?: string | null): number | null {
    if (!value) return null
    const hasTz = /([zZ]|[+-]\d{2}:?\d{2})$/.test(value)
    const time = new Date(hasTz ? value : `${value}Z`).getTime()
    return Number.isNaN(time) ? null : time
}

function isOnline(lastSeen: string | null | undefined, now: number): boolean {
    const time = parseLastSeen(lastSeen)
    return time !== null && now - time < ONLINE_THRESHOLD_MS
}



const MemberList = ({
    members,
    currentUserId,
    limit,
    }: {
        members: TripMember[]
        currentUserId?: string
        limit?: number
    }) => {
    const [expanded, setExpanded] = useState(false)
    const visible = limit && !expanded ? members.slice(0, limit) : members
    const hiddenCount = members.length - visible.length
    return (
        <div className="space-y-2">
            {visible.map((m) => {
                // You are obviously online while viewing this page.
                const online = m.user_id === currentUserId || isOnline(m.last_seen, Date.now())

                return (
                    <Link
                        key={m.user_id}
                        to={`/profile/${m.user_id}`}
                        className={`flex items-center gap-3 -mx-2 px-2 py-1.5 rounded-lg ${ROLE_TEXT[m.role]} hover:bg-[var(--tint)] transition-colors ${
                            online ? "" : "opacity-60 hover:opacity-100"
                        }`}
                    >
                        <div className="relative shrink-0">
                            <div className="w-9 h-9 rounded-full overflow-hidden bg-accent">
                                <img
                                    src={m.image_url || "/default.png"}
                                    className={`w-full h-full object-cover ${online ? "" : "grayscale"}`}
                                    alt={m.full_name}
                                />
                            </div>
                            <span
                                aria-hidden="true"
                                className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${
                                    online ? "bg-emerald-500" : "bg-gray-300"
                                }`}
                            />
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate">{m.full_name}</p>
                            <p
                                className={`text-xs truncate ${
                                    online ? "text-emerald-600" : "text-muted-foreground"
                                }`}
                            >
                                {online ? "Online" : "Offline"}
                            </p>
                        </div>
                    </Link>
                )
            })}
            {limit && members.length > limit && (
                <button
                    type="button"
                    onClick={() => setExpanded((v) => !v)}
                    className="w-full rounded-lg py-1.5 text-xs font-medium text-primary hover:bg-primary/5"
                >
                    {expanded ? "Show less" : `Show ${hiddenCount} more`}
                </button>
            )}
        </div>
    )
}

function TripPage() {
    const { id } = useParams()
    const { user: currentUser } = useAuth()
    const [trip, setTrip] = useState<TripDetail | TripPublicView | null>(null)
    const [isMember, setIsMember] = useState(false)
    const [invitations, setInvitations] = useState<TripInvitationRead[]>([])
    const [inviteModalOpen, setInviteModalOpen] = useState(false)
    const [settingsModalOpen, setSettingsModalOpen] = useState(false)
    const [loading, setLoading] = useState(true)
    const [progress, setProgress] = useState({
        total: 0,
        done: 0,
        percent: 0,
    })
    const { showToast } = useToast()
    const navigate = useNavigate()
    const [requestingJoin, setRequestingJoin] = useState(false)
    const [hasRequestedJoin, setHasRequestedJoin] = useState(false)
    const [requestModalOpen, setRequestModalOpen] = useState(false)
    const [createModalOpen, setCreateModalOpen] = useState(false)

    const [myInvitation, setMyInvitation] = useState<MyTripInvitation | null>(null)
    const [respondingInvite, setRespondingInvite] = useState(false)
    const [reloadKey, setReloadKey] = useState(0)
    const [dataVersion, setDataVersion] = useState(0)

    useEffect(() => {
        if (!id) return

        const fetchAll = async () => {
            try {
                setLoading(true)
                let view: {
                    is_member: boolean
                    member_trip: TripDetail | null
                    public_trip: TripPublicView | null
                }
                try {
                    const res = await customFetch(`/trips/${id}/view`)
                    view = res.data
                } catch {
                    showToast("This trip is private or doesn't exist", "error")
                    return
                }

                if (view.is_member && view.member_trip) {
                    setTrip(view.member_trip)
                    setIsMember(true)
                    setMyInvitation(null)

                    // Invitations are optional extra data
                    try {
                        const invitationsRes = await customFetch(`/trips/${id}/invitations`)
                        setInvitations(invitationsRes.data || [])
                    } catch {
                        setInvitations([])
                    }
                    return
                }

                if (view.public_trip) {
                    setTrip(view.public_trip)
                    setIsMember(false)

                    try {
                        const invRes = await customFetch(`/trips/${id}/my-invitation`)
                        setMyInvitation(invRes.data ?? null)
                    } catch {
                        setMyInvitation(null)
                    }
                    try {
                        const reqRes = await customFetch(`/trips/my-join-requests`)
                        setHasRequestedJoin(
                            (reqRes.data ?? []).some(
                                (r: { trip_id: string; status: string }) =>
                                    r.trip_id === id && r.status === "pending"
                            )
                        )
                    } catch {
                        setHasRequestedJoin(false)
                    }
                }
            } finally {
                setLoading(false)
            }
        }
        fetchAll()
    }, [id, showToast, reloadKey])

    if (loading) {
        return <Loading className="h-full" message="Loading trip" />
    }
    if (!trip) {
        return <Navigate to="/home" />
    }
    const coverImage =
        trip.city?.images?.[0] ||
        "/tripDefault.png";    // member-only derived data — only valid when isMember is true
    const today = new Date();
    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
    ].join("-");

    const tripHasNotEnded = trip.end_date.slice(0, 10) >= todayString;
    
    const members = trip.members 
    const canSeeDetails = isMember || trip.is_public

    const memberCount = isMember ? members.length : (trip as TripPublicView).member_count

    const roleOrder: Record<TripMember["role"], number> = { creator: 0, organizer: 1, member: 2 }
    const sortedMembers = [...members].sort((a, b) => roleOrder[a.role] - roleOrder[b.role])
    const creator = sortedMembers.filter((m) => m.role === "creator")
    const organizers = sortedMembers.filter((m) => m.role === "organizer")
    const crewMembers = sortedMembers.filter((m) => m.role === "member")


    const conversationId = isMember ? (trip as TripDetail).conversation_id : null


    const currentUserRole = isMember
        ? members.find((m) => m.user_id === currentUser?.user_id)?.role ?? "member"
        : "member"
    const canAddActivity = isMember && ["creator", "organizer"].includes(currentUserRole)
    const canManageRequests = isMember && ["creator", "organizer"].includes(currentUserRole)
    const isFull = memberCount >= LIMITS.MAX_TRIP_MEMBERS
    const inviteBlockedReason = !tripHasNotEnded
        ? "This trip has ended"
        : isFull
            ? `This trip is full (max ${LIMITS.MAX_TRIP_MEMBERS} members)`
            : undefined

    const addInvitation = (invitation: TripInvitationRead) => {
        setInvitations((current) => [...current, invitation])
    }

    const handleRequestJoin = async (message: string | null) => {
        if (hasRequestedJoin) return
        try {
            setRequestingJoin(true)

            await customFetch(`/trips/${trip.id}/join-requests`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ message }),
            })

            setHasRequestedJoin(true)
            setRequestModalOpen(false)
            showToast("Join request sent successfully!", "success")
        } catch (err) {
            showToast(
                err instanceof Error ? err.message : "Could not send join request",
                "error"
            )
        } finally {
            setRequestingJoin(false)
        }
    }

    const handleAcceptInvitation = async () => {
        if (isFull) return
        try {
            setRespondingInvite(true)
            await customFetch(`/trips/${trip.id}/accept_invitation`, { method: "POST" })
            showToast("You joined the trip!", "success")
            setReloadKey((k) => k + 1)   // refetch as a member
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Could not accept invitation", "error")
        } finally {
            setRespondingInvite(false)
        }
    }

    const handleDeclineInvitation = async () => {
        try {
            setRespondingInvite(true)
            await customFetch(`/trips/${trip.id}/decline_invitation`, { method: "POST" })
            showToast("Invitation declined", "success")
            setMyInvitation(null)
            if (!("is_public" in trip) || !trip.is_public) navigate("/home")
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Could not decline invitation", "error")
        } finally {
            setRespondingInvite(false)
        }
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 min-h-full">

            {/* LEFT SIDE */}
            <div className="lg:col-span-2 lg:border-r space-y-4 pb-6">

            <div className="relative flex min-h-52 w-full items-end bg-muted sm:min-h-60">
                <img
                    src={coverImage}
                    alt={trip.city.name ?? ""}
                    className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                <div className="relative w-full px-4 pb-12 pt-20 text-white">
                    <h1 className="line-clamp-2 [overflow-wrap:anywhere] text-xl font-bold md:text-2xl">{trip.name}</h1>

                    <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-white/90">
                        <span className="flex items-center gap-1.5">
                            <MapPin size={14} />
                            <Link to={`/places/id/${trip.city.id}/?kind=city`} className="hover:underline">
                                {trip.city.name}, {trip.city.country}
                            </Link>
                        </span>
                        <span className="max-sm:hidden">-</span>
                        <span className="flex items-center gap-1.5">
                            <Calendar size={14} />
                            {formatDateRange(trip.start_date, trip.end_date)}
                        </span>
                    </div>

                    {!isMember && (
                        <p className="mt-1 text-xs text-white/70">
                            {memberCount} members{"is_public" in trip && trip.is_public ? " · Public trip" : " · Private trip"}
                        </p>
                    )}
                </div>
            </div>

            {/* ACTION BAR */}
            <div className="relative z-10 -mt-9 mx-4 md:mx-12 rounded-2xl border bg-background shadow-2xs p-3 flex flex-wrap items-center gap-2">
                {isMember ? (
                    <>
                    {canManageRequests && tripHasNotEnded && (

                        <Button
                            variant="primary"
                            shape="pill"
                            className="flex flex-1 items-center justify-center gap-2 transition-transform hover:scale-101 sm:flex-none"
                            disabled={!!inviteBlockedReason}
                            title={inviteBlockedReason}
                            onClick={() => setInviteModalOpen(true)}
                        >
                            <UserPlus size={16} />
                            <span>Invite Member</span>
                        </Button>
                    )}

                        <Button
                            variant="secondary"
                            shape="pill"
                            className="flex flex-1 items-center justify-center gap-2 border transition-transform hover:scale-101 sm:flex-none"
                            disabled={!conversationId}
                            onClick={() => conversationId && navigate(`/messages/${conversationId}`)}
                        >
                            <MessageCircle size={16} />
                            <span>Group chat</span>
                        </Button>

                        <Button
                            variant="ghost"
                            aria-label="Trip settings"
                            className="ml-auto hover:scale-110 transition-transform"
                            onClick={() => setSettingsModalOpen(true)}
                        >
                            <Settings size={18} />
                        </Button>
                    </>
                ) : (
                    <>
                        {!myInvitation && tripHasNotEnded && !isFull && (
                            <Button
                                variant="primary"
                                shape="pill"
                                className="flex flex-1 items-center justify-center gap-2 transition-transform hover:scale-101 sm:flex-none"
                                onClick={() => setRequestModalOpen(true)}
                                disabled={requestingJoin || hasRequestedJoin}
                            >
                                <UserPlus size={16} />
                                <span>
                                    {requestingJoin ? "Sending..." : hasRequestedJoin ? "Request sent" : "Request to join"}
                                </span>
                            </Button>
                        )}
                        {trip.is_public && (
                        <Button
                            variant="secondary"
                            shape="pill"
                            className="border flex items-center gap-2 hover:scale-101 transition-transform"
                            onClick={() => setCreateModalOpen(true)}
                        >
                            <MapPin size={16} />
                            <span className="sm:hidden">Copy trip</span>
                            <span className="max-sm:hidden">Plan a similar trip</span>
                        </Button>
                        )}
                    </>

                )}
            </div>
            {/* INVITATION BANNER */}
            {!isMember && myInvitation && (
                <div className="mx-4 md:mx-12 rounded-xl border border-primary/20 bg-primary/10 p-4 text-sm text-primary space-y-3">
                    <div>
                        <p className="font-medium">
                            {myInvitation.inviter_full_name
                                ? `${myInvitation.inviter_full_name} invited you to join this trip`
                                : "You're invited to join this trip"}
                        </p>
                        {myInvitation.message && (
                            <p className="mt-1 text-primary/70 [overflow-wrap:anywhere]">“{myInvitation.message}”</p>
                        )}
                    </div>
                    {isFull && (
                        <p className="text-xs text-destructive">
                            This trip is full (max {LIMITS.MAX_TRIP_MEMBERS} members)
                        </p>
                    )}
                    <div className="flex gap-2">
                        <Button
                            variant="primary"
                            shape="pill"
                            className="flex-1 sm:flex-none flex items-center justify-center gap-2"
                            onClick={handleAcceptInvitation}
                            disabled={respondingInvite || isFull}
                        >
                            <Check size={16} />
                            <span>{respondingInvite ? "Processing..." : "Accept"}</span>
                        </Button>
                        <Button
                            variant="secondary"
                            shape="pill"
                            className="flex-1 sm:flex-none border"
                            onClick={handleDeclineInvitation}
                            disabled={respondingInvite}
                        >
                            Decline
                        </Button>
                    </div>
                </div>
            )}

            {canSeeDetails && (
                <>
                    <div className="px-4 md:px-12 lg:hidden">
                        <TripThemeCard
                            theme={trip.theme_description}
                            canEdit={isMember && canManageRequests}
                            onEdit={() => setSettingsModalOpen(true)}
                        />
                    </div>
                    <MobileTripSummary
                        members={sortedMembers}
                        total={progress.total}
                        done={progress.done}
                        percent={progress.percent}
                    />
                </>
            )}

            
            {canSeeDetails ? (
                <>
                    <div className="rounded-md space-y-4 px-4">
                        <TripActivities
                            key={`activities-${dataVersion}`}
                            tripId={trip.id}
                            cityId={trip.destination_city_id}
                            startDate={trip.start_date}
                            endDate={trip.end_date}
                            canAddActivity={canAddActivity && tripHasNotEnded}
                            canMarkDone={canAddActivity}
                            onProgressChange={setProgress}
                        />
                    </div>
                    {isMember ? (
                        <div className="rounded-md space-y-4 px-4">
                            <SharedBucketList
                                key={`bucket-${dataVersion}`}
                                tripId={trip.id}
                                currentUserId={currentUser?.user_id}
                                cityName={trip.city.name}
                            />
                        </div>
                        ) : (
                            <>
                            </>
                        )}
                    <div className="rounded-md space-y-4 px-4">
                        <TripMemories
                            tripId={trip.id}
                            isMember={isMember}
                            currentUserId={currentUser?.user_id}
                            currentUserRole={currentUserRole}
                        />
                    </div>
                </>
            ) : (
                <div className="mx-4 md:mx-12 rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                    {myInvitation
                        ? "Accept the invitation to see the activities, memories and members."
                        : "This is a private trip. Details are visible to members only."}
                </div>
            )}
            </div>
            {canSeeDetails && (
                <>
                    {/* RIGHT SIDE */}
                    <div className="p-4 lg:p-5 space-y-3 bg-[#f8fafc] border-t lg:border-t-0">
                        <div className="hidden space-y-3 lg:block">
                            <TripThemeCard
                                theme={trip.theme_description}
                                canEdit={canManageRequests}
                                onEdit={() => setSettingsModalOpen(true)}
                            />

                            <PlanningProgressCard
                                total={progress.total}
                                done={progress.done}
                                percent={progress.percent}
                                startDate={trip.start_date}
                                endDate={trip.end_date}
                            />
                        </div>
                        <div id="crew" className="scroll-mt-4 rounded-md border bg-white p-4">
                            <div className="space-y-5">

                            {creator.length > 0 && (
                                <div>
                                <h2 className="font-semibold text-xs text-muted-foreground mb-2">
                                    CREATOR · {creator.length}
                                </h2>

                                <MemberList members={creator} currentUserId={currentUser?.user_id} limit={5} />
                                </div>
                            )}

                            {organizers.length > 0 && (
                                <div>
                                <h2 className="font-semibold text-xs text-muted-foreground mb-2">
                                    ORGANIZERS · {organizers.length}
                                </h2>

                                <MemberList members={organizers}  currentUserId={currentUser?.user_id} limit={5}/>
                                </div>
                            )}

                            {crewMembers.length > 0 && (
                                <div>
                                <h2 className="font-semibold text-xs text-muted-foreground mb-2">
                                    CREW MEMBERS · {crewMembers.length}
                                </h2>

                                <MemberList members={crewMembers} currentUserId={currentUser?.user_id} limit={10}/>
                                </div>
                            )}

                            </div>
                        </div>

                        {canManageRequests && (
                            <PendingRequests
                                tripId={trip.id}
                                memberCount={members.length}
                                invitations={invitations}
                                onInvitationCancelled={(invitationId) =>
                                    setInvitations((current) => current.filter((inv) => inv.id !== invitationId))
                                }
                                onMemberApproved={(member) => {
                                    setInvitations((current) => current.filter((inv) => inv.invitee_id !== member.user_id))
                                    setTrip((c) =>
                                        c && !c.members.some((m) => m.user_id === member.user_id)
                                            ? { ...(c as TripDetail), members: [...(c as TripDetail).members, member] }
                                            : c
                                    )
                                }}
                            />
                        )}
                    </div>
                </>
            )}
            

            {/* MODALS */}
            {isMember && (
            <>
                <InviteMemberModal
                open={inviteModalOpen}
                onClose={() => setInviteModalOpen(false)}
                tripId={trip.id}
                tripName={trip.name}
                tripMemberIds={members.map((m) => m.user_id)}
                invitedUserIds={invitations.map((inv) => inv.invitee_id)}
                onInvitationSent={addInvitation}
                />
                <TripSettingsModal
                open={settingsModalOpen}
                onClose={() => {
                    setSettingsModalOpen(false)
                    setDataVersion((v) => v + 1)
                }}
                trip={trip as TripDetail & { is_public: boolean }}
                currentUserId={currentUser?.user_id ?? ""}
                currentUserRole={currentUserRole}
                onTripUpdated={(updatedTrip) => {
                    setTrip((c) => (c ? { ...c, ...updatedTrip } : c))
                    setDataVersion((v) => v + 1)
                }}
                onMemberRemoved={(userId) =>
                    setTrip((c) =>
                    c && isMember
                        ? {
                            ...(c as TripDetail),
                            members: (c as TripDetail).members.filter(
                            (m) => m.user_id !== userId
                            ),
                        }
                        : c
                    )
                }
                onMemberRoleUpdated={(updatedMember) =>
                    setTrip((c) =>
                    c && isMember
                        ? {
                            ...(c as TripDetail),
                            members: (c as TripDetail).members.map((m) =>
                            m.user_id === updatedMember.user_id
                                ? updatedMember
                                : m
                            ),
                        }
                        : c
                    )
                }
                onTripDeleted={() => {
                    setSettingsModalOpen(false)
                    navigate("/home")
                }}
                onTripleave={() => {
                    setSettingsModalOpen(false)
                    navigate("/home")
                }}
                />
            </>
            )}
            <CloneTripForm
                open={createModalOpen}
                onClose={() => setCreateModalOpen(false)}
                source={{
                    id: trip.id,
                    name: trip.name,
                    theme_description: trip.theme_description,
                    start_date: trip.start_date,
                    end_date: trip.end_date,
                    city: trip.city,
                }}
            />
            <RequestJoinModal
                open={requestModalOpen}
                onClose={() => setRequestModalOpen(false)}
                tripName={trip.name}
                submitting={requestingJoin}
                onSubmit={handleRequestJoin}
            />
        </div>
    )
}

export default TripPage