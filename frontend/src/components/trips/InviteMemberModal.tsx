import { useEffect, useRef, useState } from 'react'
import { Search, UserPlus } from 'lucide-react'

import Modal from '@/components/common/Modal'
import Button from '@/components/common/Button'
import { customFetch } from '@/lib/utils'
import { useToast } from '@/providers/ToastProvider'
import { LIMITS } from '@/lib/tripRules'

interface Friend {
  friend_id: string | null
  id: number | null
  image_url: string | null
  full_name: string | null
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


interface InviteMemberModalProps {
    open: boolean
    onClose: () => void
    tripId: string
    tripName: string
    onInvitationSent: (invitation: TripInvitationRead) => void
    tripMemberIds: string[]
    invitedUserIds: string[]
}

function InviteMemberModal({
  open,
  onClose,
  tripId,
  tripName,
  onInvitationSent,
  tripMemberIds,
  invitedUserIds,
}: InviteMemberModalProps) {
    const { showToast } = useToast()
    const searchInputRef = useRef<HTMLInputElement>(null)
    const [search, setSearch] = useState('')
    const [message, setMessage] = useState('')

    const [friends, setFriends] = useState<Friend[]>([])

    const [loadingFriends, setLoadingFriends] = useState(false)

    const [invitingUserId, setInvitingUserId] = useState<string | null>(null)

    const getFriendStatus = (friendId: string | null) => {
        if (!friendId) return 'unknown'

        if (tripMemberIds.includes(friendId)) {
            return 'member'
        }

        if (invitedUserIds.includes(friendId)) {
            return 'pending'
        }

        return 'available'
    }

    useEffect(() => {
    if (!open){
        setSearch('')
        setMessage('')
        return
    } 
    const timeout = setTimeout(() => {
        searchInputRef.current?.focus()
    }, 0)

    return () => clearTimeout(timeout)
    }, [open])

    useEffect(() => {
        if (!open) return

        const fetchFriends = async () => {
        try {
            setLoadingFriends(true)

            const response = await customFetch('/friends')
            setFriends(response.data || [])
        } catch (err) {
            showToast(
            err instanceof Error
                ? err.message
                : 'Could not fetch friends',
            'error'
            )
        } finally {
            setLoadingFriends(false)
        }
        }

        fetchFriends()
    }, [open])

    const filteredFriends = friends.filter((friend) =>
        friend.full_name?.toLowerCase().includes(search.toLowerCase())
    )

    const handleInvite = async (friendId: string) => {
        try {
            setInvitingUserId(friendId)

            const response = await customFetch(`/trips/${tripId}/invitations`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    invitee_id: friendId,
                    message: message.trim() || null,
                }),
            })

            showToast('Invitation sent!', 'success')
            setMessage('')
            onInvitationSent(response.data)
        } catch (err) {
            showToast(
                err instanceof Error
                    ? err.message
                    : 'Could not send invitation',
                'error'
            )
        } finally {
            setInvitingUserId(null)
        }
        
    }
    
    return (
        <Modal
        open={open}
        onClose={onClose}
        title={`Invite users to ${tripName}`}
        >
        <div className="space-y-5">

            {/* Search input */}
            <div className="relative">
            <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for a user..."
                className="
                h-11 w-full
                rounded-lg
                border
                bg-background
                pl-10 pr-4
                outline-none
                transition-colors
                focus:border-primary
                "
            />
            </div>

            <div>
                <div className="space-y-1.5">
                    <label htmlFor="invite-message" className="text-xs font-semibold text-gray-500">
                        Message (optional, sent with your next invitation)
                    </label>
                    <textarea
                        id="invite-message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        maxLength={LIMITS.MESSAGE_MAX}
                        rows={2}
                        placeholder="Add a short message"
                        className="w-full resize-none rounded-lg border bg-background p-3 text-sm outline-none transition-colors focus:border-primary"
                    />
                    <p className="mb-4 text-right text-xs text-muted-foreground">
                        {message.length}/{LIMITS.MESSAGE_MAX}
                    </p>
                </div>
                <h3 className="mb-2 text-xs font-semibold text-gray-500">
                    {search ? 'Search results' : 'Your friends'}
                </h3>

                {loadingFriends ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                    Loading friends...
                    </p>
                ) : friends.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                        You don't have any friends yet.
                    </p>
                    ) : filteredFriends.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                        No friends found.
                    </p>
                    ) : (
                    <div className="space-y-1">
                    {filteredFriends.map((friend) => {
                        const status = getFriendStatus(friend.friend_id)

                        return (
                            <div
                                key={friend.friend_id ?? friend.id}
                                className="
                                    flex items-center gap-3
                                    rounded-lg
                                    p-2
                                    transition-colors
                                    hover:bg-muted
                                "
                            >
                                {/* Avatar */}
                                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[var(--tint)]">
                                    <img
                                        src={friend.image_url || '/default.png'}
                                        alt={friend.full_name || 'User'}
                                        className="h-full w-full object-cover"
                                    />
                                </div>

                                {/* Name */}
                                <p className="flex-1 truncate text-sm font-semibold text-gray-900">
                                    {friend.full_name || 'Unknown user'}
                                </p>

                                {/* Invite button */}
                                <Button
                                    variant={status === 'available' ? 'primary' : 'secondary'}
                                    size="sm"
                                    className="flex items-center gap-1.5"
                                    onClick={() => {
                                        if (friend.friend_id && status === 'available') {
                                            handleInvite(friend.friend_id)
                                        }
                                    }}
                                    disabled={
                                        !friend.friend_id ||
                                        status !== 'available' ||
                                        invitingUserId === friend.friend_id
                                    }
                                >
                                    <UserPlus size={14} />

                                    {invitingUserId === friend.friend_id
                                        ? 'Inviting...'
                                        : status === 'member'
                                            ? 'In trip'
                                            : status === 'pending'
                                                ? 'Pending'
                                                : 'Invite'}
                                </Button>
                            </div>
                        )
                    })}
                    </div>
                )}
            </div>

        </div>
        </Modal>
    )
}

export default InviteMemberModal