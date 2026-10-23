import { useEffect, useState } from "react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import PendingUserRow from "@/components/common/PendingUserRow"

export interface PendingInvitation {
    id: string
    invitee_id: string
    invitee_full_name: string
    invitee_image_url: string | null
}

interface JoinRequest {
    id: string
    requester_id: string
    requester_full_name: string
    requester_image_url: string | null
    message: string | null
}

export interface ApprovedMember {
    user_id: string
    role: "member"
    joined_at: string
    full_name: string
    image_url: string | null
}

interface PendingRequestsProps {
    tripId: string
    invitations: PendingInvitation[]
    onInvitationCancelled: (invitationId: string) => void
    onMemberApproved: (member: ApprovedMember) => void
}

function PendingRequests({ tripId, invitations, onInvitationCancelled, onMemberApproved }: PendingRequestsProps) {
    const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([])
    const [busyId, setBusyId] = useState<string | null>(null)
    const { showToast } = useToast()

    useEffect(() => {
        customFetch(`/trips/${tripId}/join-requests`)
            .then((res) => setJoinRequests(res.data || []))
            .catch(() => setJoinRequests([]))
    }, [tripId])

    const runAction = async (id: string, action: () => Promise<void>, successMessage: string) => {
        try {
            setBusyId(id)
            await action()
            showToast(successMessage, "success")
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Something went wrong", "error")
        } finally {
            setBusyId(null)
        }
    }

    const approveRequest = (request: JoinRequest) =>
        runAction(request.id, async () => {
            await customFetch(`/trips/${tripId}/join-requests/${request.id}/approve`, { method: "POST" })
            setJoinRequests((current) => current.filter((r) => r.id !== request.id))
            onMemberApproved({
                user_id: request.requester_id,
                role: "member",
                joined_at: new Date().toISOString(),
                full_name: request.requester_full_name,
                image_url: request.requester_image_url,
            })
        }, "Join request approved")

    const declineRequest = (request: JoinRequest) =>
        runAction(request.id, async () => {
            await customFetch(`/trips/${tripId}/join-requests/${request.id}/decline`, { method: "POST" })
            setJoinRequests((current) => current.filter((r) => r.id !== request.id))
        }, "Join request declined")

    const cancelInvitation = (invitation: PendingInvitation) =>
        runAction(invitation.id, async () => {
            await customFetch(`/trips/${tripId}/invitations/${invitation.id}`, { method: "DELETE" })
            onInvitationCancelled(invitation.id)
        }, "Invitation cancelled")

    if (joinRequests.length === 0 && invitations.length === 0) return null

    return (
        <div className="rounded-md border p-4 bg-white space-y-5">
            {joinRequests.length > 0 && (
                <div>
                    <h2 className="font-semibold text-xs text-muted-foreground mb-2">
                        JOIN REQUESTS · {joinRequests.length}
                    </h2>
                    <div className="space-y-2">
                        {joinRequests.map((r) => (
                            <PendingUserRow
                                key={r.id}
                                userId={r.requester_id}
                                fullName={r.requester_full_name}
                                imageUrl={r.requester_image_url}
                                subtitle={r.message}
                                busy={busyId === r.id}
                                onAccept={() => approveRequest(r)}
                                acceptLabel="Approve"
                                onDecline={() => declineRequest(r)}
                            />
                        ))}
                    </div>
                </div>
            )}

            {invitations.length > 0 && (
                <div>
                    <h2 className="font-semibold text-xs text-muted-foreground mb-2">
                        PENDING INVITATIONS · {invitations.length}
                    </h2>
                    <div className="space-y-2">
                        {invitations.map((inv) => (
                            <PendingUserRow
                                key={inv.id}
                                userId={inv.invitee_id}
                                fullName={inv.invitee_full_name}
                                imageUrl={inv.invitee_image_url}
                                subtitle="Invited · waiting for reply"
                                busy={busyId === inv.id}
                                onDecline={() => cancelInvitation(inv)}
                                declineLabel="Cancel invitation"
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

export default PendingRequests
