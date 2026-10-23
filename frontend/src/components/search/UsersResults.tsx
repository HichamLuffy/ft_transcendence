import { useEffect, useState } from "react";
import { Link } from "react-router";
import ResultsLayout from "./ResultsLayout";
import { usePaginated, LIMIT } from "./usePaginated";
import type { User } from "../friends/MiniSearchFunctionality";
import { cn, customFetch } from "@/lib/utils";
import { useToast } from "@/providers/ToastProvider";
import Loading from "../Loading";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TRAVEL_STYLE_MAP } from "@/lib/statics";
import { FriendshipButton } from "@/pages/ProfilePage";
import type { Friendship } from "@/lib/dtos";
import { useAuth } from "@/providers/AuthProvider";
import TravelStyleBadge from "../common/TravelStyleBadge";

// Matches the backend's ProfileOut: { id, profile: { full_name, image_url, ... } | null }
// type UserItem = {
//   id: string;
//   profile?: { full_name?: string | null; image_url?: string | null } | null;
// };

// const FILTERS = ["All", "Boo"];

// // /users/ accepts q (search text, max 25 chars), page and page_size.
// const buildPath = (page: number, search: string, _filter: string) =>
//   `/users/?page=${page}&page_size=${LIMIT}` +
//   (search ? `&q=${encodeURIComponent(search.slice(0, 25))}` : "");

// const parse = (data: any) => ({
//   items: (data.users ?? []) as UserItem[],
//   total: (data.total ?? 0) as number,
// });

interface UserSeachFilter {
  country?: string;
  exclude_friends: boolean
}





function UserSearchCard({ user, onChange }: { user: User, onChange: (user: User) => void }) {
  const { user: currUser } = useAuth()

  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card p-2.5 sm:gap-4 sm:p-3">
      {/* Avatar: responsive sizing + shrink-0 to prevent compression */}
      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full sm:h-16 sm:w-16">
        <img
          src={user.profile.image_url || "/default.png"}
          alt={user.profile.full_name}
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Main Info */}
      <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <h3 className="truncate text-sm font-semibold text-gray-900 sm:text-base dark:text-white">
            {user.profile.full_name}
          </h3>
          <span className="text-xs text-gray-300 dark:text-gray-700">|</span>
          <h4 className="shrink-0 text-xs font-medium text-gray-500 sm:text-sm dark:text-gray-400">
            <span>{user.profile.country}</span>
          </h4>
        </div>

        {user.profile.bio && (
          <p
            className="truncate text-[11px] text-muted-foreground sm:text-xs"
            title={user.profile.bio}
          >
            {user.profile.bio}
          </p>
        )}

        {/* Travel Style Badges */}
        {user.profile.travel_style && user.profile.travel_style.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 pt-0.5 sm:gap-1.5">
            {user.profile.travel_style.map((s) => (
              <TravelStyleBadge key={s} style={s} />
            ))}
          </div>
        )}
      </div>

      {/* Action Button: shrink-0 keeps it from collapsing */}
      <div className="shrink-0 self-center">
        <FriendshipButton
          friendship={user.friendship}
          currUser={currUser}
          iconOnly
          otherUser={user.id}
          onChange={(f: Friendship | null) => {
            onChange({ ...user, friendship: f })
          }}
        />
      </div>
    </div>
  )
}

export default function UsersResults({ search }: { search: string }) {


  const [users, setUsers] = useState<User[]>([])
  const { showToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState<UserSeachFilter>({ exclude_friends: true })
  const [total, setTotal] = useState<number>(0)
  const PAGE_SIZE = 20

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true)
        const d = await customFetch(`/users/?q=${search}&page_size=${PAGE_SIZE}&exclude_friends=false`)
        if (!d.success) throw new Error(d.message)

        setUsers(d.data.users)
        setTotal(d.data.total)
        console.log(d);

      }
      catch (err) {
        console.log(err);

        showToast(err instanceof Error ? err.message : "Could not fetch users")
      }
      finally {
        setLoading(false)
      }

    }
    fetchUsers()
  }, [search])

  if (loading) {
    return (<Loading message="Loading users..." />)
  }

  const total_pages = Math.ceil(total / PAGE_SIZE)

  return (
    <div className=" p-4 mt-10 h-full">
      <div className="space-y-2 h-full ">
        {users.map((u) => (
          <UserSearchCard  key={u.id} user={u} onChange={(user: User) => setUsers((prev) => prev.map((u) => (u.id === user.id ? user: u )))} />
        ))}
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-1.5  dark:border-gray-800 dark:bg-gray-900 mx-auto w-fit">
        <button
          disabled={page === 1}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 disabled:pointer-events-none disabled:opacity-40 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <span className="px-2 text-sm font-medium text-gray-700 select-none dark:text-gray-300">
          {page} <span className="text-gray-400 dark:text-gray-600">/</span> {total_pages}
        </span>

        <button
          disabled={page === total_pages}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 disabled:pointer-events-none disabled:opacity-40 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}