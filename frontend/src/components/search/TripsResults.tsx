import { useState } from "react";
import TripCard, { type Trip } from "@/components/trips/TripCard";
import ResultsLayout from "./ResultsLayout";
import { usePaginated, LIMIT } from "./usePaginated";

const FILTERS = ["All"];

// /trips/search takes q, page and page_size (no trailing slash: the route is "/search").
const buildPath = (page: number, search: string, _filter: string) =>
  `/trips/search?page=${page}&page_size=${LIMIT}` +
  (search ? `&q=${encodeURIComponent(search)}` : "");

// The backend returns a plain list with no total, so we guess:
// a full page means there may be one more page, a short page means this is the last.
const parse = (data: any, page: number) => {
  const items: Trip[] = Array.isArray(data) ? data : [];
  const total = items.length === LIMIT ? (page + 1) * LIMIT : page * LIMIT;
  return { items, total };
};

export default function TripsResults({ search }: { search: string }) {
  const [filter, setFilter] = useState(FILTERS[0]);
  const { items, page, setPage, maxPages, loading } = usePaginated<Trip>({
    buildPath,
    parse,
    search,
    filter,
  });

  return (
    <ResultsLayout
      label="trips"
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
      {items.map((t) => (
        <TripCard key={t.id} trip={t} />
      ))}
    </ResultsLayout>
  );
}