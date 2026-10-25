import { useState } from "react";
import PlaceCard, { type Place } from "@/components/places/PlaceCard";
import ResultsLayout from "./ResultsLayout";
import { usePaginated, LIMIT } from "./usePaginated";

const FILTERS = ["All", "A-Z", "Rating", "Trending"];

const buildPath = (page: number, search: string, _filter: string) => {
  let path;
    if (_filter == "All") {
      path = search ? `/places/search/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}` : `/places/page/?index=${page}`;
    }
    else if (_filter == "A-Z") {
      path = search ? `/places/A-Z/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}` : `/places/A-Z/?index=${page}`;
    }
    else if (_filter == "Rating") {
      path = search ? `/places/rating/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}` : `/places/rating/?index=${page}`; 
    }
    else if (_filter == "Trending") {
      path = search ? `/places/trending/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}` : `/places/trending/?index=${page}`;
    }
    return path
}


const parse = (data: any) => ({
  items: (data.places ?? []) as Place[],
  total: (data.total ?? 0) as number,
});

export default function PlacesResults({ search }: { search: string }) {
  const [filter, setFilter] = useState(FILTERS[0]);
  const { items, page, setPage, maxPages, loading } = usePaginated<Place>({
    buildPath,
    parse,
    search,
    filter,
  });

  return (
    <ResultsLayout
      label="places"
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
      {items.map((p) => (
        <PlaceCard key={p.id} place={p} />
      ))}
    </ResultsLayout>
  );
}