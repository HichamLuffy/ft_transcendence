import { useState } from "react";
import PlaceCard, { type Place } from "@/components/places/PlaceCard";
import ResultsLayout from "./ResultsLayout";
import { usePaginated, LIMIT } from "./usePaginated";

const FILTERS = ["All", "A-Z", "Rating", "Trending"];

const buildPath = (page: number, search: string, _filter: string) => {
  if (_filter == "All") {
    return search ? `/city/search/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}` : `/city/page/?index=${page}`
  } 
  else if (_filter == "A-Z") {
    return search ? `/city/A-Z/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}` : `/city/A-Z/?index=${page}`
  }
  else if (_filter == "Rating") {
    return search ? `/city/rating/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}` : `/city/rating/?index=${page}`
  }
  else if (_filter == "Trending") {
    return search ? `/city/trending/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}` : `/city/trending/?index=${page}`
  }
}
  // search
  //   ? `/city/search/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}`
  //   : `/city/page/?index=${page}`;

// Your city endpoints return the list under "places" too (same as before).
const parse = (data: any) => ({
  items: (data.places ?? []) as Place[],
  total: (data.total ?? 0) as number,
});

export default function CitiesResults({ search }: { search: string }) {
  const [filter, setFilter] = useState(FILTERS[0]);
  const { items, page, setPage, maxPages, loading } = usePaginated<Place>({
    buildPath,
    parse,
    search,
    filter,
  });

  return (
    <ResultsLayout
      label="cities"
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
      {items.map((c) => (
        <PlaceCard key={c.id} place={c} />
      ))}
    </ResultsLayout>
  );
}