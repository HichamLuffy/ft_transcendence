import { useState } from "react";
import { useSearchParams } from "react-router";
import { Search } from "lucide-react";
import PlacesResults from "@/components/search/PlacesResults";
import CitiesResults from "@/components/search/CitiesResults";
import UsersResults from "@/components/search/UsersResults";
import TripsResults from "@/components/search/TripsResults";
import { FILTERS } from "../components/search/Filters"

const TABS = { places: PlacesResults, cities: CitiesResults, users: UsersResults, trips: TripsResults };
type Tab = keyof typeof TABS;
const TAB_NAMES = Object.keys(TABS) as Tab[];
const STATUSES = ["upcoming", "ongoing", "past"];

function SearchPage() {
  const [params, setParams] = useSearchParams();

  const rawTab = params.get("tab");
  const tab: Tab = TAB_NAMES.includes(rawTab as Tab) ? (rawTab as Tab) : "places";
  const rawPage = Number(params.get("page"))
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const rawStatus = params.get("status") ?? "";
  const initialStatus = STATUSES.includes(rawStatus) ? rawStatus : "";
  const initialCityIds = params.getAll("city").slice(0, 10);

  const initialQ = params.get("q") ?? "";
  const rawFilter = params.get("filter") ?? "";
  const filter = FILTERS.includes(rawFilter) ? rawFilter : FILTERS[0];
  const setFilter = (f: string) =>
  setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("filter", f);
        return next;
      },
      { replace: true },
    );
  const [draft, setDraft] = useState(initialQ);
  const [search, setSearch] = useState(initialQ);

  const setPage = (p: number, opts?: { replace?: boolean }) =>
  setParams(
    (prev) => {
      const next = new URLSearchParams(prev);
      if (p <= 1) next.delete("page");
      else next.set("page", String(p));
      return next;
    },
    { replace: opts?.replace ?? false },
  );

  return (
    <div className="p-3 lg:p-6">
      <h1 className="text-3xl font-black text-gray-900">Search</h1>
      <p className="mt-1 text-gray-500">
        Find your next adventure from curated community destinations.
      </p>

      {/* <label> */}
        <form
        className="mt-6 flex items-center gap-2 rounded-full border bg-white px-4 py-2.5 text-gray-400"
        onSubmit={(e) => {
          e.preventDefault()
          setSearch(draft.trim())
          setPage(1);
        }}>
          <select
            className="rounded-full border bg-white px-2 py-1 text-sm text-gray-500"
            value={tab}
            onChange={(e) => setParams({ tab: e.target.value }, { replace: true })}
            >
            {TAB_NAMES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <Search size={16} />
          <input
            aria-label="Search"
            value={draft}
            maxLength={100}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Search cities, places, trips..."
            className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
            />
          </form>
      {/* </label> */}

      {tab === "trips" ? (
        <TripsResults
          key={`trips-${initialStatus}-${initialCityIds.join(",")}`}
          search={search}
          initialStatus={initialStatus}
          initialCityIds={initialCityIds}
          page={page}
          onPageChange={setPage}
        />
      ) : (
        (() => {
          const Results = TABS[tab];
          const tags = params.getAll("tag");
          return <Results key={`${tab}-${search}`} search={search} tags={tags} filter={filter} onFilter={setFilter}/>;
        })()
      )}
    </div>
  );
}

export default SearchPage;