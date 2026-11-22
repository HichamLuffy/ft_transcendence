import { Link } from "react-router"
import type { TripMember } from "@/pages/TripPage"

const ROLE_TEXT: Record<TripMember["role"], string> = {
    creator: "text-indigo-700",
    organizer: "text-teal-700",
    member: "text-blue-700",
}


function isOnline(lastSeen: string | null | undefined) {
    if (!lastSeen) return false

    const lastSeenTime = new Date(lastSeen + "Z").getTime()
    const fiveMinutes = 5 * 60 * 1000

    return Date.now() - lastSeenTime < fiveMinutes
}

export default function MemberList({ members, currentUserId }: {
    members: TripMember[]
    currentUserId?: string
}) {
    return (
        <div className="space-y-2">
            {members.map((m) => {
                const online = m.user_id === currentUserId || isOnline(m.last_seen)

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
        </div>
    )
}