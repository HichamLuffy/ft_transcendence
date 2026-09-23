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

interface TripMember {
    user_id: string
    role: "creator" | "organizer" | "member"
    joined_at: string
    full_name: string
    image_url: string | null
}

interface TripDetail {
    id: string
    name: string
    start_date: string
    end_date: string
    theme_description: string | null
    destination_place_id: string
    members: TripMember[]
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
    const [trip, setTrip] = useState<TripDetail | null>(null)
    const [invitations, setInvitations] = useState<TripInvitationRead[]>([])
    const [inviteModalOpen, setInviteModalOpen] = useState(false)
    const [settingsModalOpen, setSettingsModalOpen] = useState(false)
    const [loading, setLoading] = useState(true)
    const { showToast } = useToast()
    const [activeDay, setActiveDay] = useState("day1")
    const navigate = useNavigate()
    const roleOrder: Record<TripMember["role"], number> ={
        creator: 0,
        organizer: 1,
        member: 2,
    }

    useEffect(() => {
        if (!id) return

        const fetchAll = async () => {
            try {
                setLoading(true)
                const [tripRes, invitationsRes] = await Promise.all([
                    customFetch(`/trips/${id}`),
                    customFetch(`/trips/${id}/invitations`),
                ])
                setTrip(tripRes.data || null)
                setInvitations(invitationsRes.data || [])
            } catch (err) {
                showToast(err instanceof Error ? err.message : "Could not fetch trip", "error")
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
    const visibleAvatars = trip.members.slice(0, 4)
    const extraCount = trip.members.length - visibleAvatars.length
    const addInvitation = (invitation: TripInvitationRead) => {
        setInvitations((current) => [...current, invitation])
    }
    const sortedMembers = [...trip.members].sort(
        (a, b) => roleOrder[a.role] - roleOrder[b.role]
    )
    const ROLE_TEXT: Record<TripMember["role"], string> = {
        creator: "text-indigo-700",
        organizer: "text-teal-700",
        member: "text-blue-700",
    }
    const creator = sortedMembers.filter((m) => m.role === "creator")
    const organizers = sortedMembers.filter((m) => m.role === "organizer")
    const crewMembers = sortedMembers.filter((m) => m.role === "member")
    const MemberList = ({ members }: { members: TripMember[] }) => (
        <div className="space-y-2">
            {members.map((m) => (
                <Link
                    key={m.user_id}
                    to={`/profile/${m.user_id}`}
                    className={`flex items-center gap-3 -mx-2 px-2 py-1.5 rounded-lg ${ROLE_TEXT[m.role]} hover:bg-secondary/50 hover:zoom-101 transition:transform transition-colors`}
                >
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-accent shrink-0">
                        <img
                            src={m.image_url || "/default.png"}
                            className="w-full h-full object-cover"
                            alt={m.full_name}
                        />
                    </div>

                    <p className="text-sm font-medium truncate flex-1">
                        {m.full_name}
                    </p>
                </Link>
            ))}
        </div>
    )

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-1">
            {/* main column */}
            <div className="lg:col-span-2 space-y-4">
                <div className="">
                    <div className="relative w-full h-56 bg-muted">
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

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

                        <div className="absolute bottom-11 left-4 text-white">
                            <h1 className="text-xl md:text-2xl font-bold">
                                {trip.name}
                            </h1>

                            <div className="flex items-center gap-1.5 mt-1 text-sm text-white/90">
                                <MapPin size={14} />
                                <span>Destination</span>
                                <span className="mx-1">-</span>
                                <Calendar size={14} />
                                <span>
                                    {formatDateRange(trip.start_date, trip.end_date)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Floating action bar */}
                    <div className="relative z-10 -mt-9 mx-12 rounded-2xl border bg-background shadow-2xs px-4 py-3 flex items-center gap-2">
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
                        >
                            <MessageCircle size={16} />
                            <span>Open Group Chat</span>
                        </Button>

                        <Button
                            variant="ghost"
                            className="ml-auto hover:scale-110 transition-transform"
                            onClick={() => setSettingsModalOpen(true)}
                        >
                            <Settings size={18} />
                        </Button>
                    </div>
                </div>
                <div className="rounded-md space-y-4 px-4">
                    <TripActivities
                        tripId={trip.id}
                        startDate={trip.start_date}
                        endDate={trip.end_date}
                        canAddActivity={
                            ["creator", "organizer"].includes(
                                trip.members.find((m) => m.user_id === currentUser?.user_id)?.role ?? ""
                            )
                        }
                    />
                </div>
            </div>

            {/* right column */}
            <div className="md:p-5 space-y-3">
                {trip.theme_description && (
                    <div className="bg-primary/10 border border-primary/20 rounded-md p-4">
                        <h1 className="text-xl md:text-2xl font-bold text-primary">Theme</h1>
                        <p className="text-primary/70 text-sm">{trip.theme_description}</p>
                    </div>
                )}

                
                    <div className="bg rounded-md border p-4">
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
                
            </div>
            <InviteMemberModal
                open={inviteModalOpen}
                onClose={() => setInviteModalOpen(false)}
                tripId={trip.id}
                tripName={trip.name}
                tripMemberIds={trip.members.map((member) => member.user_id)}
                invitedUserIds={invitations.map((invitation) => invitation.invitee_id)}
                onInvitationSent={addInvitation}
            />
            <TripSettingsModal
                open={settingsModalOpen}
                onClose={() => setSettingsModalOpen(false)}
                trip={trip}
                currentUserId={currentUser?.user_id ?? ""}
                currentUserRole={
                    trip.members.find(
                        (member) => member.user_id === currentUser?.user_id
                    )?.role ?? "member"
                }
                onTripUpdated={(updatedTrip) => {
                    setTrip((current) =>
                        current
                            ? {
                                ...current,
                                ...updatedTrip,
                            }
                            : current
                    )
                }}
                onMemberRemoved={(userId) => {
                    setTrip((current) =>
                        current
                            ? {
                                ...current,
                                members: current.members.filter(
                                    (member) => member.user_id !== userId
                                ),
                            }
                            : current
                    )
                }}
                onMemberRoleUpdated={(updatedMember) => {
                    setTrip((current) =>
                        current
                            ? {
                                ...current,
                                members: current.members.map((member) =>
                                    member.user_id === updatedMember.user_id
                                        ? updatedMember
                                        : member
                                ),
                            }
                            : current
                    )
                }}
                onTripDeleted={() => {
                    setSettingsModalOpen(false)
                    navigate("/home")
                }}
                onTripleave={() => {
                    setSettingsModalOpen(false)
                    navigate("/home")
                }}
            />
        </div>
    )
}

export default TripPage