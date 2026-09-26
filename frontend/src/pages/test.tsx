// function Test() {
//   return (
//     <div>
//       <h1>test</h1>
//     </div>
//   );
// }

// export default Test

import { useEffect, useMemo, useState } from "react";
import { Search, MapPin } from "lucide-react";
import { customFetch, cn } from "@/lib/utils";
import { useToast } from "@/providers/ToastProvider";
import Loading from "@/components/Loading";
import PlaceCard, { type Place } from "@/components/places/PlaceCard";

const REGIONS = ["All", "Europe", "Asia", "Africa", "America", "Popular", "Trending"];

function Home() {
  const { showToast } = useToast();
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("All");

  useEffect(() => {
    const fetchPlaces = async () => {
      try {
        setLoading(true);
        const res = await customFetch("/places/"); // confirm this path against your backend
        setPlaces(res.data || []);
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Could not fetch places", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchPlaces();
  }, []);

  const filteredPlaces = useMemo(() => {
    return places.filter((place) => {
      const matchesSearch = `${place.name} ${place.country ?? ""}`
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesRegion =
        region === "All" || place.continent?.toLowerCase() === region.toLowerCase();
      return matchesSearch && matchesRegion;
    });
  }, [places, search, region]);

  if (loading) {
    return <Loading className="h-full" message="Loading places" />;
  }

  return (
    <div className="flex gap-6 p-6">
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-bold">Discover</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Find your next adventure from curated community destinations.
        </p>

        <label className="mt-4 flex items-center gap-2 rounded-xl border bg-muted/30 px-3 py-2.5 text-muted-foreground">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search cities, countries, regions..."
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>

        <div className="mt-4 flex flex-wrap gap-2">
          {REGIONS.map((r) => (
            <button
              key={r}
              onClick={() => setRegion(r)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm transition-colors",
                region === r
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-transparent text-muted-foreground hover:bg-muted/50",
              )}
            >
              {r}
            </button>
          ))}
        </div>

        {filteredPlaces.length === 0 ? (
          <p className="mt-8 text-sm text-muted-foreground">No places match your search.</p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filteredPlaces.map((place) => (
              <PlaceCard key={place.id} place={place} />
            ))}
          </div>
        )}
      </div>

      <aside className="hidden w-72 shrink-0 space-y-4 lg:block">
        {places[0] && (
          <div className="overflow-hidden rounded-2xl border">
            <p className="px-4 pt-4 text-sm font-semibold text-muted-foreground">
              Trending cities
            </p>
            <div className="mt-3 aspect-4/3 w-full">
              <img
                src={places[0].image_url ?? "/default.png"}
                alt={places[0].name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-4">
              <h3 className="font-semibold">{places[0].name}</h3>
              {places[0].country && (
                <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin size={12} />
                  <span>{places[0].country}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

export default Home;