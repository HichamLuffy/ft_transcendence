import { useState } from "react";
import { Link } from "react-router";
import ResultsLayout from "./ResultsLayout";
import { usePaginated, LIMIT } from "./usePaginated";

// Matches the backend's ProfileOut: { id, profile: { full_name, image_url, ... } | null }
type UserItem = {
  id: string;
  profile?: { full_name?: string | null; image_url?: string | null } | null;
};

const FILTERS = ["All"];

// /users/ accepts q (search text, max 25 chars), page and page_size.
const buildPath = (page: number, search: string, _filter: string) =>
  `/users/?page=${page}&page_size=${LIMIT}` +
  (search ? `&q=${encodeURIComponent(search.slice(0, 25))}` : "");

const parse = (data: any) => ({
  items: (data.users ?? []) as UserItem[],
  total: (data.total ?? 0) as number,
});

export default function UsersResults({ search }: { search: string }) {
  const [filter, setFilter] = useState(FILTERS[0]);
  const { items, page, setPage, maxPages, loading } = usePaginated<UserItem>({
    buildPath,
    parse,
    search,
    filter,
  });

  return (
    <ResultsLayout
      label="users"
      filters={FILTERS}
      filter={filter}
      onFilter={(f) => {
        setFilter(f);
        setPage(1);
      }}
      loading={loading}
      isEmpty={items.length === 0}
      page={page}
      maxPages={maxPages}
      onPage={setPage}
    >
      {items.map((u) => (
        <Link
          key={u.id}
          to={`/profile/${u.id}`}
          className="flex items-center gap-3 rounded-2xl border p-3 hover:bg-muted/50"
        >
          <img
            src={u.profile?.image_url ?? "/default.png"}
            alt=""
            className="h-10 w-10 rounded-full object-cover"
          />
          <p className="text-sm font-semibold">{u.profile?.full_name ?? "Unnamed user"}</p>
        </Link>
      ))}
    </ResultsLayout>
  );
}