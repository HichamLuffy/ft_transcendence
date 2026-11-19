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
      path = search ? `/city/search/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}${tagQuery}` : `/city/page/?index=${page}${tagQuery}`;
    }
    else if (_filter == "A-Z") {
      path = search ? `/city/A-Z/search/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}${tagQuery}` : `/city/A-Z/?index=${page}${tagQuery}`;
    }
    else if (_filter == "Z-A") {
      path = search ? `/city/A-Z/search/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}${tagQuery}&desc=true` : `/city/A-Z/?index=${page}${tagQuery}&desc=true`;
    }
    else if (_filter == "Rating ↑") {
      path = search ? `/city/rating/search/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}${tagQuery}&desc=true` : `/city/rating/?index=${page}${tagQuery}&desc=true`; 
    }
    else if (_filter == "Rating ↓") {
      path = search ? `/city/rating/search/?name=${encodeURIComponent(search)}&offset=${(page - 1) * LIMIT}&limit=${LIMIT}${tagQuery}` : `/city/rating/?index=${page}${tagQuery}`; 
    }
    else if (_filter == "Trending") {
      path = search ? `/city/trending/search/?name=${encodeURIComponent(search)}&offset=${page}&limit=${LIMIT}${tagQuery}` : `/city/trending/?index=${page}${tagQuery}`;
    }
    else if (_filter == "week") {
      path = search ? `/city/trending/search/?name=${encodeURIComponent(search)}&offset=${page}&limit=${LIMIT}${tagQuery}&period=week` : `/city/trending/?index=${page}${tagQuery}&period=week`;
    }
    else if (_filter == "month") {
      path = search ? `/city/trending/search/?name=${encodeURIComponent(search)}&offset=${page}&limit=${LIMIT}${tagQuery}&period=month` : `/city/trending/?index=${page}${tagQuery}&period=month`;
    }
    else if (_filter == "year") {
      path = search ? `/city/trending/search/?name=${encodeURIComponent(search)}&offset=${page}&limit=${LIMIT}${tagQuery}&period=year` : `/city/trending/?index=${page}${tagQuery}&period=year`;
    }
    return path
}

const parse = (data: unknown) => {
  const result = data as {
    places?: Place[];
    total?: number;
  };
  return {
    items: (result.places ?? []) as Place[],
    total: (result.total ?? 0) as number,
  }
   
};

export default function CitiesResults({ search, tags = [], filter, onFilter }: { search: string, tags?: string[], filter: string, onFilter: (f: string) => void}) {
  const { items, page, setPage, maxPages, loading } = usePaginated<Place>({buildPath, parse, search, filter, tags});

  return (
    <ResultsLayout
      label="cities"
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
      {items.map((c) => (
        <PlaceCard key={c.id} place={c} />
      ))}
    </ResultsLayout>
  );
}