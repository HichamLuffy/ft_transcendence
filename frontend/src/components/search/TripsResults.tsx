import { useState, useEffect } from "react";
import { X } from "lucide-react";
import TripCard, { type Trip } from "@/components/trips/TripCard";
import { customFetch } from "@/lib/utils";
import Loading from "../Loading";

type City = { id: string; name: string; country?: string };
type Status = "" | "upcoming" | "ongoing" | "past";
type Filters = {
  dateFrom: string;
  dateTo: string;
  status: Status;
  sort: "newest" | "soonest";
  cities: City[];
};

const EMPTY: Filters = { dateFrom: "", dateTo: "", status: "", sort: "newest", cities: [] };
const PAGE_SIZE = 12;
const STATUSES: { value: Status; label: string }[] = [
  { value: "", label: "All" },
  { value: "upcoming", label: "Upcoming" },
  { value: "ongoing", label: "Ongoing" },
  { value: "past", label: "Past" },
];

export default function TripsResults({
  search,
  initialStatus = "",
  initialCityIds = [],
}: {
  search: string;
  initialStatus?: string;
  initialCityIds?: string[];
}) {
  // starting filters come from the URL (see SearchPage)
  const [filters, setFilters] = useState<Filters>(() => ({
    ...EMPTY,
    status: (STATUSES.some((s) => s.value === initialStatus) ? initialStatus : "") as Status,
    // placeholder chips: the id is enough to search, the name is filled in below
    cities: initialCityIds.map((id) => ({ id, name: "Loading…" })),
  }));
  const [trips, setTrips] = useState<Trip[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);

  // changing any filter goes back to page 1
  const update = (patch: Partial<Filters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  };
  const hasFilters = !!(filters.dateFrom || filters.dateTo || filters.status || filters.cities.length);

  // the URL only has city ids, so fetch the names once to show real chips
  useEffect(() => {
    if (initialCityIds.length === 0) return;
    let cancelled = false;

    Promise.all(
      initialCityIds.map((id) =>
        customFetch(`/city/id/${id}`)
          .then((res) => res.data as City)
          .catch(() => null),
      ),
    ).then((found) => {
      if (cancelled) return;
      setFilters((f) => ({
        ...f,
        cities: f.cities.map((c) => {
          const city = found.find((x) => x?.id === c.id);
          return city
            ? { id: city.id, name: city.name, country: city.country }
            : { ...c, name: "Unknown city" };
        }),
      }));
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // changing the search text also goes back to page 1
  useEffect(() => {
    setPage(1);
  }, [search]);

  // only the city ids matter for the request, so resolving the names does not refetch
  const cityKey = filters.cities.map((c) => c.id).join(",");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const timeout = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ page: String(page), page_size: String(PAGE_SIZE) });
        if (search.trim()) params.set("q", search.trim());
        if (filters.dateFrom) params.set("date_from", filters.dateFrom);
        if (filters.dateTo) params.set("date_to", filters.dateTo);
        if (filters.status) params.set("status", filters.status);
        if (filters.sort !== "newest") params.set("sort", filters.sort);
        filters.cities.forEach((c) => params.append("destination_city_ids", c.id));

        const res = await customFetch(`/trips/search?${params.toString()}`);
        if (cancelled) return;
        const rows: Trip[] = res.data || [];
        setTrips((prev) => (page === 1 ? rows : [...prev, ...rows]));
        setHasMore(rows.length === PAGE_SIZE);
      } catch {
        if (cancelled) return;
        if (page === 1) setTrips([]);
        setHasMore(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filters.dateFrom, filters.dateTo, filters.status, filters.sort, cityKey, page]);

  return (
    <div>
      {/* ---------- filters ---------- */}
      <div className="mt-4 space-y-3">
        {/* row 1: status + sort */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1.5">
            {STATUSES.map((s) => (
              <button
                key={s.value}
                // status and dates both mean "when", so picking a status clears the dates
                onClick={() => update({ status: s.value, dateFrom: "", dateTo: "" })}
                className={`rounded-full border px-3 py-1 text-sm ${
                  filters.status === s.value
                    ? "border-primary bg-[var(--accent)] text-primary-foreground"
                    : "bg-background text-muted-foreground hover:bg-muted"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-3">
            {hasFilters && (
              <button
                onClick={() => update(EMPTY)}
                className="text-xs text-muted-foreground underline hover:text-foreground"
              >
                Clear all
              </button>
            )}
            <select
              value={filters.sort}
              onChange={(e) => update({ sort: e.target.value as Filters["sort"] })}
              className="rounded-lg border bg-background px-2 py-1.5 text-sm"
            >
              <option value="newest">Newest</option>
              <option value="soonest">Oldest</option>
            </select>
          </div>
        </div>

        {/* row 2: cities + dates */}
        <div className="flex flex-wrap gap-3">
          <CityFilter cities={filters.cities} onChange={(cities) => update({ cities })} />

          <div className="flex items-center gap-2 rounded-xl border bg-muted/30 px-3 py-1.5 text-sm">
            <input
              type="date"
              value={filters.dateFrom}
              max={filters.dateTo || undefined}
              onChange={(e) => update({ dateFrom: e.target.value, status: "" })}
              className="bg-transparent outline-none"
            />
            <span className="text-muted-foreground">→</span>
            <input
              type="date"
              value={filters.dateTo}
              min={filters.dateFrom || undefined}
              onChange={(e) => update({ dateTo: e.target.value, status: "" })}
              className="bg-transparent outline-none"
            />
          </div>
        </div>
      </div>

      {/* ---------- results ---------- */}
      <div className="mt-5">
        {loading && trips.length === 0 ? (
          <Loading message="Loading trips" />
        ) : trips.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-muted-foreground">
              {hasFilters || search.trim() ? "No trips match these filters." : "No public trips found."}
            </p>
            {hasFilters && (
              <button onClick={() => update(EMPTY)} className="mt-2 text-sm text-primary underline">
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* old results stay visible (dimmed) while new ones load */}
            <div
              className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
                loading && page === 1 ? "opacity-50" : ""
              }`}
            >
              {trips.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
            {hasMore && (
              <div className="mt-6 text-center">
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={loading}
                  className="rounded-full border px-5 py-2 text-sm hover:bg-muted disabled:opacity-50"
                >
                  {loading ? "Loading…" : "Load more"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- city picker: type, click a result, it becomes a chip ---------- */
function CityFilter({ cities, onChange }: { cities: City[]; onChange: (c: City[]) => void }) {
  const [text, setText] = useState("");
  const [options, setOptions] = useState<City[]>([]);

  useEffect(() => {
    const q = text.trim();

    if (!q) {
      setOptions([]);
      return;
    }

    let cancelled = false;

    const t = setTimeout(async () => {
      try {
        const res = await customFetch(`/city/search/?name=${encodeURIComponent(q)}`);

        if (!cancelled) {
          setOptions(res.data?.places ?? []);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("City search failed:", error);
          setOptions([]);
        }
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [text]);

  // hide cities that are already selected
  const choices = options.filter((o) => !cities.some((c) => c.id === o.id)).slice(0, 6);

  const add = (city: City) => {
    if (cities.length >= 10) return; // backend allows at most 10
    onChange([...cities, city]);
    setText("");
  };
  const remove = (id: string) => onChange(cities.filter((c) => c.id !== id));

  return (
    <div className="relative min-w-[240px] flex-1">
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border bg-muted/30 px-3 py-1.5">
        {cities.map((c) => (
          <span
            key={c.id}
            className="inline-flex items-center gap-1 rounded-full bg-primary/10 py-0.5 pl-2.5 pr-1 text-xs font-medium text-primary"
          >
            {c.name}
            <button
              onClick={() => remove(c.id)}
              aria-label={`Remove ${c.name}`}
              className="rounded-full p-0.5 hover:bg-primary/20"
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={cities.length ? "Add another city…" : "Any destination — type a city"}
          className="min-w-[8rem] flex-1 bg-transparent py-0.5 text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>

      {choices.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-xl border bg-background shadow-lg">
          {choices.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => add(c)}
                className="flex w-full items-baseline justify-between px-3 py-2 text-left text-sm hover:bg-muted"
              >
                <span>{c.name}</span>
                {c.country && <span className="text-xs text-muted-foreground">{c.country}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}