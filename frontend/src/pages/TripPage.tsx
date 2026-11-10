import { useEffect, useState } from "react"
import { useParams, Navigate, useNavigate } from "react-router"
import { UserPlus, MessageCircle, Calendar, MapPin, Settings, Check } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import Loading from "@/components/Loading"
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
interface TripMember {
    user_id: string
    role: "creator" | "organizer" | "member"
    joined_at: string
    full_name: string
    image_url: string | null
    conversation_id: string | null
    last_seen: string | null
}

interface CityRead {
    id: string
    name: string | null
    country: string | null
    category: string | null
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

const ONLINE_THRESHOLD_MS = 2 * 60 * 1000 // 2 minutes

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

function formatLastSeen(lastSeen: string | null | undefined, now: number): string {
    const time = parseLastSeen(lastSeen)
    if (time === null) return "Offline"

    const minutes = Math.floor((now - time) / 60_000)
    if (minutes < 60) return `Last seen ${Math.max(minutes, 1)}m ago`

    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `Last seen ${hours}h ago`

    const days = Math.floor(hours / 24)
    return days < 30 ? `Last seen ${days}d ago` : "Offline"
}


const MemberList = ({
    members,
    currentUserId,
}: {
    members: TripMember[]
    currentUserId?: string
}) => {
    // Re-evaluate every 30s so people drift to offline without a refetch.
    const [now, setNow] = useState(() => Date.now())

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 30_000)
        return () => clearInterval(timer)
    }, [])

    return (
        <div className="space-y-2">
            {members.map((m) => {
                // You are obviously online while viewing this page.
                const online = m.user_id === currentUserId || isOnline(m.last_seen, now)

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
                                {online ? "Online" : formatLastSeen(m.last_seen, now)}
                            </p>
                        </div>

                        {m.conversation_id && (
                            <Link
                                to={`/messages/${m.conversation_id}`}
                                title={`Message ${m.full_name}`}
                                className="shrink-0 rounded-full p-2 text-gray-400 hover:bg-white hover:text-[var(--accent-deep)]"
                            >
                                <MessageCircle size={18} />
                            </Link>
                        )}
                    </Link>
                )
            })}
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
                const tripRes = await customFetch(`/trips/${id}`)
                setTrip(tripRes.data)
                setIsMember(true)
                setMyInvitation(null)

                const invitationsRes = await customFetch(`/trips/${id}/invitations`)
                setInvitations(invitationsRes.data || [])
            } catch {
                try {
                    const publicRes = await customFetch(`/trips/${id}/public`)
                    setTrip(publicRes.data)
                    setIsMember(false)

                    try {
                        const invRes = await customFetch(`/trips/${id}/my-invitation`)
                        setMyInvitation(invRes.data ?? null)
                    } catch {
                        setMyInvitation(null)
                    }
                } catch {
                    showToast("This trip is private or doesn't exist", "error")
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
        "https://images.unsplash.com/photo-1528360983277-13d401cdc186";    // member-only derived data — only valid when isMember is true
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

    const addInvitation = (invitation: TripInvitationRead) => {
        setInvitations((current) => [...current, invitation])
    }

    const handleRequestJoin = async () => {
        try {
            setRequestingJoin(true)

            await customFetch(`/trips/${trip.id}/join-requests`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ message: null }),
            })

            setHasRequestedJoin(true)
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

            <div className="relative w-full h-48 sm:h-56 bg-muted">
                <img src={coverImage} alt={trip.city.name ?? ""} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
                <div className="absolute bottom-11 left-4 right-4 text-white">
                    <h1 className="text-xl md:text-2xl font-bold line-clamp-2">{trip.name}</h1>

                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 mt-1 text-sm text-white/90">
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
                        <p className="text-xs text-white/70 mt-1">
                            {memberCount} members{"is_public" in trip && trip.is_public ? " · Public trip" : " · Private trip"}
                        </p>
                    )}
                </div>
            </div>

            {/* ACTION BAR */}
            <div className="relative z-10 -mt-9 mx-4 md:mx-12 rounded-2xl border bg-background shadow-2xs p-3 flex flex-wrap items-center gap-2">
                {isMember ? (
                    <>
                        <Button
                            variant="primary"
                            shape="pill"
                            className="flex items-center gap-2 hover:scale-101 transition-transform"
                            onClick={() => setInviteModalOpen(true)}
                        >
                            <UserPlus size={16} />
                            <span>Invite Member</span>
                        </Button>

                        <Button
                            variant="secondary"
                            shape="pill"
                            className="border flex items-center gap-2 hover:scale-101 transition-transform"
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
                        {!myInvitation && tripHasNotEnded && (
                            <Button
                                variant="primary"
                                shape="pill"
                                className="flex items-center gap-2 hover:scale-101 transition-transform"
                                onClick={handleRequestJoin}
                                disabled={requestingJoin || hasRequestedJoin}
                            >
                                <UserPlus size={16} />
                                <span>
                                    {requestingJoin ? "Sending..." : hasRequestedJoin ? "Request sent" : "Request to join"}
                                </span>
                            </Button>
                        )}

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
                            <p className="text-primary/70 mt-1">“{myInvitation.message}”</p>
                        )}
                    </div>

                    <div className="flex gap-2">
                        <Button
                            variant="primary"
                            shape="pill"
                            className="flex-1 sm:flex-none flex items-center justify-center gap-2"
                            onClick={handleAcceptInvitation}
                            disabled={respondingInvite}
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

            
            {canSeeDetails ? (
                <>
                    <div className="rounded-md space-y-4 px-4">
                        <TripActivities
                            key={`activities-${dataVersion}`}
                            tripId={trip.id}
                            cityId={trip.destination_city_id}
                            startDate={trip.start_date}
                            endDate={trip.end_date}
                            canAddActivity={canAddActivity}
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
                        {trip.theme_description && (
                            <div className="bg-primary/10 border border-primary/20 rounded-md p-4">
                                <h1 className="text-xl md:text-2xl font-bold text-primary">
                                    Theme
                                </h1>

                                <p className="text-primary/70 text-sm">
                                    {trip.theme_description}
                                </p>
                            </div>
                        )}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-primary">
                                        Planning progress
                                    </span>

                                    <span className="text-sm font-semibold text-primary">
                                        {progress.percent}%
                                    </span>
                                </div>

                                <div
                                    className="h-2 w-full overflow-hidden rounded-full bg-primary/15"
                                    role="progressbar"
                                    aria-label="Planning progress"
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={progress.percent}
                                >
                                    <div
                                        className="h-full rounded-full bg-primary transition-all duration-300"
                                        style={{ width: `${progress.percent}%` }}
                                    />
                                </div>

                            <p className="text-xs text-primary/70">
                                {progress.done} of {progress.total} activities completed
                            </p>
                        </div>
                        <div className="rounded-md border p-4 bg-white">
                            <div className="space-y-5">

                            {creator.length > 0 && (
                                <div>
                                <h2 className="font-semibold text-xs text-muted-foreground mb-2">
                                    CREATOR · {creator.length}
                                </h2>

                                <MemberList members={creator} currentUserId={currentUser?.user_id} />
                                </div>
                            )}

                            {organizers.length > 0 && (
                                <div>
                                <h2 className="font-semibold text-xs text-muted-foreground mb-2">
                                    ORGANIZERS · {organizers.length}
                                </h2>

                                <MemberList members={organizers}  currentUserId={currentUser?.user_id}/>
                                </div>
                            )}

                            {crewMembers.length > 0 && (
                                <div>
                                <h2 className="font-semibold text-xs text-muted-foreground mb-2">
                                    CREW MEMBERS · {crewMembers.length}
                                </h2>

                                <MemberList members={crewMembers} currentUserId={currentUser?.user_id}/>
                                </div>
                            )}

                            </div>
                        </div>

                        {canManageRequests && (
                            <PendingRequests
                                tripId={trip.id}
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
                onClose={() => setSettingsModalOpen(false)}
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
        </div>
    )
}

export default TripPage