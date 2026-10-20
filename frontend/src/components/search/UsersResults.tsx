import { useEffect, useState } from "react";
import { Link } from "react-router";
import ResultsLayout from "./ResultsLayout";
import { usePaginated, LIMIT } from "./usePaginated";
import type { User } from "../friends/MiniSearchFunctionality";
import { customFetch } from "@/lib/utils";
import { useToast } from "@/providers/ToastProvider";
import Loading from "../Loading";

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

export default function UsersResults({ search }: { search: string }) {


  const [users, setUsers] = useState<User[]>([])
  const {showToast} = useToast()
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)

  useEffect(()=>
  {
    const fetchUsers = async () => {
      try{
        setLoading(true)
        const d = await customFetch(`/users/?q=${search}`)
        if (!d.success) throw new Error(d.message)
        
        setUsers(d.data.users)
        console.log(d);
        
      }
      catch(err)
      {
        console.log(err);
        
        showToast(err instanceof Error ? err.message : "Could not fetch users")
      }
      finally{
        setLoading(false)
      }

    }
    fetchUsers()
  }, [search])

  if (loading){
    return (<Loading message="Loading users..." />)
  }

  return (
    <div className="border p-4 mt-10">
      <pre>{JSON.stringify(users, null, 2)}</pre>
      <div>qp</div>
    </div>
  );
}