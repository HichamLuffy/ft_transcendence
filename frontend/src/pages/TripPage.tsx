import { useEffect, useState } from "react"
import { useParams, Navigate, useNavigate } from "react-router"
import { MoreVertical, UserPlus, MessageCircle, Calendar, MapPin, Settings } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import Loading from "@/components/Loading"
import Button from "@/components/common/Button"
import { formatDateRange } from "@/lib/utils"
import { Link } from "react-router"
import SegmentedControl from "@/components/common/Segmentedcontrol"
import InviteMemberModal from '@/components/trips/InviteMemberModal'
import TripSettingsModal from "@/components/trips/Tripsettingsmodal"
import { useAuth } from "@/providers/AuthProvider"
import TripActivities from "@/components/trips/activities/TripActivities"
import TripMemories from "@/components/trips/memories/TripMemories"
import PendingRequests from "@/components/trips/PendingRequests"
import CloneTripForm from "@/components/trips/CloneTripForm"

interface TripMember {
    user_id: string
    role: "creator" | "organizer" | "member"
    joined_at: string
    full_name: string
    image_url: string | null
}

interface CityRead {
    id: string
    name: string | null
    country: string | null
    category: string | null
    images: string[]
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



const ROLE_BADGE: Record<TripMember["role"], string> = {
    creator: "bg-indigo-500/10 text-indigo-700",
    organizer: "bg-teal-500/10 text-teal-700",
    member: "bg-blue-500/10 text-blue-700",      
}

const ROLE_LABEL: Record<TripMember["role"], string> = {
    creator: "Creator",
    organizer: "Organizer",
    member: "Crew member",
}

const PENDING_BADGE = "bg-amber-500/10 text-amber-700" 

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

    useEffect(() => {
        if (!id) return

        const fetchAll = async () => {
            try {
                setLoading(true)
                const tripRes = await customFetch(`/trips/${id}`)
                setTrip(tripRes.data)
                setIsMember(true)
                
                const invitationsRes = await customFetch(`/trips/${id}/invitations`)
                setInvitations(invitationsRes.data || [])
            } catch (err) {
                try {
                    const publicRes = await customFetch(`/trips/${id}/public`)
                    setTrip(publicRes.data)
                    setIsMember(false)
                } catch (publicErr) {
                    showToast("This trip is private or doesn't exist", "error")
                }
            } finally {
                setLoading(false)
            }
            
        }
        fetchAll()
    }, [id])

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
    // const visibleAvatars = members.slice(0, 4)
    // const extraCount = members.length - visibleAvatars.length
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

    const ROLE_TEXT: Record<TripMember["role"], string> = {
        creator: "text-indigo-700",
        organizer: "text-teal-700",
        member: "text-blue-700",
    }

    const MemberList = ({ members }: { members: TripMember[] }) => (
        <div className="space-y-2">
            {members.map((m) => (
                <Link
                    key={m.user_id}
                    to={`/profile/${m.user_id}`}
                    className={`flex items-center gap-3 -mx-2 px-2 py-1.5 rounded-lg ${ROLE_TEXT[m.role]} hover:bg-[var(--tint)] hover:zoom-101 transition:transform transition-colors`}
                >
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-accent shrink-0">
                        <img src={m.image_url || "/default.png"} className="w-full h-full object-cover" alt={m.full_name} />
                    </div>
                    <p className="text-sm font-medium truncate flex-1">{m.full_name}</p>
                </Link>
            ))}
        </div>
    )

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

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 min-h-full">

            {/* LEFT SIDE */}
            <div className="lg:col-span-2 border-r space-y-4">

            <div className="relative w-full h-56 bg-muted">
                <img src={coverImage} alt={trip.city.name ?? ""} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />


                {/* {isMember && (
                <div className="absolute bottom-11 right-5 flex">
                    {visibleAvatars.map((m, index) => (
                    <div
                        key={m.user_id}
                        title={m.full_name}
                        className={`w-9 h-9 rounded-full border-2 border-white overflow-hidden bg-accent ${
                        index > 0 ? "-ml-3" : ""
                        }`}
                    >
                        <img
                        src={m.image_url || "/default.png"}
                        className="w-full h-full object-cover"
                        alt={m.full_name}
                        />
                    </div>
                    ))}

                    {extraCount > 0 && (
                    <div className="-ml-3 w-9 h-9 rounded-full border-2 border-white bg-black/60 text-white flex items-center justify-center text-xs font-medium">
                        +{extraCount}
                    </div>
                    )}
                </div>
                )} */}

                <div className="absolute bottom-11 left-4 text-white">
                <h1 className="text-xl md:text-2xl font-bold">
                    {trip.name}
                </h1>

                <div className="flex items-center gap-1.5 mt-1 text-sm text-white/90">
                    <MapPin size={14} />
                    <Link
                        to={`/places/id/${trip.city.id}`}
                        className=" hover:underline"
                        >
                        {trip.city.name}, {trip.city.country}
                    </Link>
                
                        
                    <span className="mx-1">-</span>

                    <Calendar size={14} />
                    <span>
                    {formatDateRange(trip.start_date, trip.end_date)}
                    </span>
                </div>

                {!isMember && (
                    <p className="text-xs text-white/70 mt-1">
                    {memberCount} members · Public trip
                    </p>
                )}
                </div>
            </div>

            {/* ACTION BAR */}
            <div className="relative z-10 -mt-9 mx-12 rounded-2xl border bg-background shadow-2xs px-4 py-3 flex items-center gap-2">
                {isMember ? (
                <>
                    <Button
                    variant="primary"
                    shape="pill"
                    className="flex items-center gap-2 hover:scale-101 transition-transform"
                    onClick={() => setInviteModalOpen(true)}
                    >
                    <UserPlus size={16} />
                    <span className="max-md:hidden">Invite Member</span>
                    </Button>

                    <Button
                    variant="secondary"
                    shape="pill"
                    className="border flex items-center gap-2 hover:scale-101 transition-transform"
                    disabled={!conversationId}
                    onClick={() => conversationId && navigate(`/messages/${conversationId}`)}
                    >
                    <MessageCircle size={16} />
                    <span className="max-md:hidden">Open Group Chat</span>
                    </Button>

                    <Button
                    variant="ghost"
                    className="ml-auto hover:scale-110 transition-transform"
                    onClick={() => setSettingsModalOpen(true)}
                    >
                    <Settings size={18} />
                    </Button>
                </>
                ) : (
                    <>
                    {tripHasNotEnded && (
                        <Button
                            variant="primary"
                            shape="pill"
                            className="flex items-center gap-2 hover:scale-101 transition-transform"
                            onClick={handleRequestJoin}
                            disabled={requestingJoin || hasRequestedJoin}
                        >
                            <UserPlus size={16} />
                            <span>
                                {requestingJoin
                                    ? "Sending..."
                                    : hasRequestedJoin
                                    ? "Request sent"
                                    : "Request join"}
                            </span>
                        </Button>
                    )}
                    
                    <Button
                        variant="secondary"
                        shape="pill"
                        className="flex items-center gap-2 hover:scale-101 transition-transform"
                        onClick={() => setCreateModalOpen(true)}
                    >
                        <MapPin size={16} />
                        <span className="max-md:hidden">Plan a similar trip</span>
                    </Button>
                    </>
                )}
            </div>

            {/* ACTIVITIES */}
            <div className="rounded-md space-y-4 px-4">
                <TripActivities
                tripId={trip.id}
                cityId={trip.destination_city_id}
                startDate={trip.start_date}
                endDate={trip.end_date}
                canAddActivity={canAddActivity}
                onProgressChange={setProgress}
                />
            </div>
            <div className="rounded-md space-y-4 px-4">
                <TripMemories
                    tripId={trip.id}
                    isMember={isMember}
                    currentUserId={currentUser?.user_id}
                    currentUserRole={currentUserRole}
                />
            </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="p-5 space-y-3 bg-[#f8fafc]">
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

                        <MemberList members={creator} />
                        </div>
                    )}

                    {organizers.length > 0 && (
                        <div>
                        <h2 className="font-semibold text-xs text-muted-foreground mb-2">
                            ORGANIZERS · {organizers.length}
                        </h2>

                        <MemberList members={organizers} />
                        </div>
                    )}

                    {crewMembers.length > 0 && (
                        <div>
                        <h2 className="font-semibold text-xs text-muted-foreground mb-2">
                            CREW MEMBERS · {crewMembers.length}
                        </h2>

                        <MemberList members={crewMembers} />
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
                onTripUpdated={(updatedTrip) =>
                    setTrip((c) => (c ? { ...c, ...updatedTrip } : c))
                }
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