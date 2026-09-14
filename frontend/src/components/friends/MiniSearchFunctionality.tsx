import { Loader2, Plus, Search } from "lucide-react";
import React, { useEffect, useState } from "react";
import Button from "../common/Button";
import { Link } from "react-router";
import { customFetch } from "@/lib/utils";

export interface UserProfile {
  full_name: string;
  bio: string;
  image_url: string;
  country: string;
}

export interface Friendship {
  created_at: string;
  updated_at: string;
  id: number;
  requester_id: string;
  addresse_id: string;
  status: "pending" | "accepted" | "rejected";
}

export interface User {
  id: string;
  profile: UserProfile;
  friendship: Friendship | null;
}

function MiniSearchFunctionality() {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true)
    const fetchUsers = async () => {
      
      try {
        const res = await customFetch(`/users/?q=${query}`);

        if (!res.success) throw new Error(res.message);

        setUsers(res.data.users);
      } catch (err) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        /* empty */
      }
      setLoading(false)
    };

    const timeout = setTimeout(fetchUsers, 1500);

    return () => clearTimeout(timeout);
  }, [query]);

  return (
    <div>
      <h5 className="font-semibold mb-2">New friends</h5>

      <div className="flex items-center gap-2 px-2 py-1.5 rounded-md border border-input bg-background text-sm focus-within:ring-1 focus-within:ring-ring mb-3">
        {
          loading ? <Loader2 size={16} className="text-muted-foreground shrink-0 animate-spin"/> : <Search size={16} className="text-muted-foreground shrink-0" />
        }
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          type="text"
          placeholder="Start typing..."
          className="bg-transparent focus:outline-none w-full text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="space-y-1 ">
        {users.length > 0 ?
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
                />
                <div className="truncate">
                  <p className="text-sm font-medium leading-none truncate">
                    {u.profile.full_name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {u.profile.country}
                  </p>
                </div>
              </div>

              {u.friendship === null ? (
                <Button
                  variant="outline"
                  aria-label={`Add ${u.profile.full_name}`}
                  className="p-1 w-8 h-8 rounded-full flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all ease-in"
                >
                  <Plus size={16} className="text-black dark:text-white block" />
                </Button>
              ) : (
                <span className="text-xs text-muted-foreground capitalize">
                  {u.friendship.status}
                </span>
              )}
            </div>
          )) : <span className="text-xs text-muted-foreground text-center block">No results found</span>}
          
      </div>
      <Link to={"#"} className="text-sm underline text-primary mt-1 float-end">
        Go to advanced search
      </Link>
    </div>
  );
}

export default MiniSearchFunctionality;