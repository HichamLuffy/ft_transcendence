import { ArrowRight, ChevronRight, Loader2, Plus, Search } from "lucide-react";
import React, { useEffect, useState } from "react";
import Button from "../common/Button";
import { Link } from "react-router";
import { cn, customFetch } from "@/lib/utils";
import { sendFriendRequest } from "@/lib/friend-crud";

export interface UserProfile {
  full_name: string;
  bio: string;
  image_url: string;
  country: string;
  travel_style?: string[]
}

export interface Friendship {
  created_at: string;
  updated_at: string;
  id: number;
  requester_id: string;
  addresse_id: string;
  status: "pending" | "accepted" | "rejected";
  conversation_id: string | null
}

export interface User {
  id: string;
  profile: UserProfile;
  friendship: Friendship | null;
}

function MiniSearchFunctionality() {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    const fetchUsers = async () => {
      try {
        const res = await customFetch(`/users/?q=${query}&page_size=5&exclude_friends=true`);

        if (!res.success) throw new Error(res.message);

        setUsers(res.data.users);
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        /* empty */
      }
      setLoading(false);
    };

    const timeout = setTimeout(fetchUsers, 500);

    return () => clearTimeout(timeout);
  }, [query]);

  return (
    <div className="p-2">
      <div className="flex justify-between items-center mb-2">
        <h5 className="font-semibold">New friends</h5>
        <Link
          to={"/search"}
          className="text-xs text-primary mt-1  hover:underline"
        >
          Go to advanced search <ChevronRight className="inline" size={16} />
        </Link>
      </div>

      <div className="flex items-center gap-2 px-2 py-1.5 rounded-md border border-input bg-background text-sm focus-within:ring-1 focus-within:ring-ring mb-3">
        {loading ? (
          <Loader2
            size={16}
            className="text-muted-foreground shrink-0 animate-spin"
          />
        ) : (
          <Search size={16} className="text-muted-foreground shrink-0" />
        )}
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          type="text"
          placeholder="Start typing..."
          className="bg-transparent focus:outline-none w-full text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="space-y-1 ">
        {users.length > 0 ? (
          users.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between p-1.5 rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-2.5 overflow-hidden">
                <img
                  src={u.profile.image_url || "/default.png"}
                  alt={u.profile.full_name}
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="truncate">
                  <Link to={`/profile/${u.id}`} className="text-sm font-medium leading-none truncate hover:underline">
                    {u.profile.full_name}
                  </Link>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {u.profile.country}
                  </p>
                </div>
              </div>

              {u.friendship === null ? (
                <Button
                  onClick={()=> {sendFriendRequest(u.id) ; setUsers((prev)=> prev.filter((u_) => u_.id != u.id)) }}
                  variant="outline"
                  aria-label={`Add ${u.profile.full_name}`}
                  className="p-1 w-8 h-8 rounded-full flex items-center  justify-center hover:bg-primary hover:text-primary-foreground transition-all ease-in"
                >
                  <Plus
                    size={16}
                    // className=" dark:text-white block"
                  />
                </Button>
              ) : (
                <span className={cn("text-[10px] font-semibold text-muted-foreground capitalize", u.friendship.status == "accepted" ? "text-green-800" : "text-yellow-700" )}>
                  {u.friendship.status}
                </span>
              )}
            </div>
          ))
        ) : (
          <span className="text-xs text-muted-foreground text-center block">
            No results found
          </span>
        )}
      </div>
    </div>
  );
}

export default MiniSearchFunctionality;
