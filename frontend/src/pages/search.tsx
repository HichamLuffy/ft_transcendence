import { useState } from "react";
import { useSearchParams } from "react-router";
import { Search } from "lucide-react";
import PlacesResults from "@/components/search/PlacesResults";
import CitiesResults from "@/components/search/CitiesResults";
import UsersResults from "@/components/search/UsersResults";
import TripsResults from "@/components/search/TripsResults";
import { FILTERS } from "@/components/search/ResultsLayout";

const TABS = { places: PlacesResults, cities: CitiesResults, users: UsersResults, trips: TripsResults };
type Tab = keyof typeof TABS;
const TAB_NAMES = Object.keys(TABS) as Tab[];
const STATUSES = ["upcoming", "ongoing", "past"];

function SearchPage() {
  const [params, setParams] = useSearchParams();

  // ---- everything below comes from the URL ----
  const rawTab = params.get("tab");
  const tab: Tab = TAB_NAMES.includes(rawTab as Tab) ? (rawTab as Tab) : "places";

  const rawStatus = params.get("status") ?? "";
  const initialStatus = STATUSES.includes(rawStatus) ? rawStatus : "";
  const initialCityIds = params.getAll("city").slice(0, 10); // backend allows at most 10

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

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Search</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Find your next adventure from curated community destinations.
      </p>

      <label className="mt-6 flex items-center gap-2 rounded-xl border bg-muted/30 px-3 py-2.5 text-muted-foreground">
        <select
          className="m-0 rounded-[5px] border border-gray p-1"
          value={tab}
          // switching tab drops the old filters from the URL
          onChange={(e) => setParams({ tab: e.target.value }, { replace: true })}
        >
          {TAB_NAMES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <Search size={16} />
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") setSearch(draft.trim());
          }}
          placeholder="Search cities, places, trips..."
          className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </label>

      {tab === "trips" ? (
        <TripsResults
          key={`trips-${initialStatus}-${initialCityIds.join(",")}`}
          search={search}
          initialStatus={initialStatus}
          initialCityIds={initialCityIds}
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