import PlaceCard, { type Place } from "@/components/places/PlaceCard";
import ResultsLayout from "./ResultsLayout";
import { FILTERS } from "./Filters"
import { usePaginated, LIMIT } from "./usePaginated";

const buildPath = (page: number, search: string, _filter: string, tags: string[] = []) => {
  let path = "";
  if (page > 100)
    return path
  const tagQuery = tags.map((t) => `&tags=${encodeURIComponent(t)}`).join("");
    if (_filter == "All") {
      path = search ? `/places/search/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}${tagQuery}` : `/places/page/?index=${page}${tagQuery}`;
    }
    else if (_filter == "A-Z") {
      path = search ? `/places/A-Z/search/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}${tagQuery}` : `/places/A-Z/?index=${page}${tagQuery}`;
    }
    else if (_filter == "Z-A") {
      path = search ? `/places/A-Z/search/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}${tagQuery}&desc=true` : `/places/A-Z/?index=${page}${tagQuery}&desc=true`;
    }
    else if (_filter == "Rating ↑") {
      path = search ? `/places/rating/search/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}${tagQuery}&desc=true` : `/places/rating/?index=${page}${tagQuery}&desc=true`; 
    }
    else if (_filter == "Rating ↓") {
      path = search ? `/places/rating/search/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}${tagQuery}` : `/places/rating/?index=${page}${tagQuery}`; 
    }
    else if (_filter == "Trending") {
      path = search ? `/places/trending/search/?name=${encodeURIComponent(search)}&offset=${page}&limit=${LIMIT}${tagQuery}` : `/places/trending/?index=${page}${tagQuery}`;
    }
    else if (_filter == "week") {
      path = search ? `/places/trending/search/?name=${encodeURIComponent(search)}&offset=${page}&limit=${LIMIT}${tagQuery}&period=week` : `/places/trending/?index=${page}${tagQuery}&period=week`;
    }
    else if (_filter == "month") {
      path = search ? `/places/trending/search/?name=${encodeURIComponent(search)}&offset=${page}&limit=${LIMIT}${tagQuery}&period=month` : `/places/trending/?index=${page}${tagQuery}&period=month`;
    }
    else if (_filter == "year") {
      path = search ? `/places/trending/search/?name=${encodeURIComponent(search)}&offset=${page}&limit=${LIMIT}${tagQuery}&period=year` : `/places/trending/?index=${page}${tagQuery}&period=year`;
    }
    return path
}


const parse = (data: unknown) => {
  const result = data as {
    places?: Place[],
    total?: number,
  };
  return {
    items: (result.places ?? []) as Place[],
    total: (result.total ?? 0) as number,
  }
};

export default function PlacesResults({ search, tags = [], filter, onFilter }: { search: string , tags?: string[], filter: string, onFilter: (f: string) => void }) {
  const { items, page, setPage, maxPages, loading } = usePaginated<Place>({buildPath, parse, search, filter, tags});

  return (
    <ResultsLayout
      label="places"
      filters={FILTERS}
      filter={filter}
      onFilter={(f) => {
        onFilter(f);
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