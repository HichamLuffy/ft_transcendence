import { useAuth } from "@/providers/AuthProvider";
import TripCard, { type Trip } from "@/components/trips/TripCard";
import { act, useState } from "react";
import { useEffect } from "react";
import { customFetch } from "@/lib/utils";
import Loading from "@/components/Loading";
import { Search } from 'lucide-react'
import { useNavigate } from "react-router";
import Tabs from "@/components/common/Tabs";
import { useToast } from "@/providers/ToastProvider";
import TripFeedCard, { type TripFeedItem } from "@/components/trips/TripPostCard";

function Home() {
  const { user } = useAuth();

  const [upcomingTrip, setUpcomingTrip] = useState<Trip | null>(null);
  const [trips, setTrips] = useState<TripFeedItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [tripsLoading, setTripsLoading] = useState(true);

  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<"trips" | "places">("places")
  
  const { showToast } = useToast()

  useEffect(() => {
    const fetchUpcomingTrip = async () => {
      try {
        setLoading(true);

        const res = await customFetch("/trips/upcoming");
        setUpcomingTrip(res.data ?? null);
      } catch (err) {
        console.error("Failed to fetch upcoming trip:", err);
        setUpcomingTrip(null);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchUpcomingTrip();
    } else {
      setUpcomingTrip(null);
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (tab != "trips") return;
    const fetchTrips = async () => {
      try {
        setTripsLoading(true);
        const res = await customFetch("/trips/tripslist");
        console.log("Public trips response:", res);
        setTrips(res.data || []);
        setTrips(res.data || []);
      }catch (err) {
        console.error("Failed to fetch public trips:", err);
        setTrips([]);
        showToast(
          err instanceof Error ? err.message : "Failed to fetch public trips",
          "error"
        );
      } finally {
        setTripsLoading(false)
      }
    };
    fetchTrips();
  }, [tab]);



  if (loading) {
    return <Loading className="h-40" message="Loading upcoming trip" />
  }

  return (
      <div className="grid grid-cols-1 lg:grid-cols-3 min-h-full h-[100000px]">

        {/* LEFT SIDE */}
        <div className="lg:col-span-2 border-r space-y-4">
          <div className="flex border-b">
            {[
              { value: "places", label: "Places" },
              { value: "trips", label: "Trips" },
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => setTab(item.value as "trips" | "places")}
                className={`
                  relative flex-1 py-4 text-sm font-medium
                  transition-colors
                  ${
                    tab === item.value
                      ? "text-black hover:bg-gray-50 hover:text-gray-900"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                  }
                `}
              >
                {item.label}

                {tab === item.value && (
                  <span
                    className="
                      absolute bottom-0 left-1/2
                      h-1 w-16
                      -translate-x-1/2
                      rounded-full
                      bg-[var(--accent-deep)]
                    "
                  />
                )}
              </button>
            ))}
          </div>
            {/* tab content */}
            <div className="">

          {tab === "places" && (
            <div className="text-center py-10 text-muted-foreground">
              Places coming soon...
            </div>
            )}

            {tab === "trips" && (
              <>
                  {tripsLoading ? (
                      <Loading className="h-40" message="Loading trips" />
                  ) : trips.length === 0 ? (
                      <div className="text-center py-10 text-muted-foreground">
                          No public trips found.
                      </div>
                  ) : (
                      <div className="flex flex-col ">
                          {trips.map((trip) => (
                              <TripFeedCard key={trip.id} trip={trip} />
                          ))}
                      </div>
                  )}
              </>
          )}

        </div>
      </div>

        {/* RIGHT SIDE */}
        <div className="p-5 space-y-3 bg-[#f8fafc] max-lg:hidden">
          <div className="relative">
            <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <input
                
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Quick search..."
                className="
                h-11 w-full
                rounded-full
                border
                bg-background
                pl-10 pr-4
                outline-none
                transition-colors
                focus:border-accent
                "
            />
          </div>
            <div className="rounded-xl border border-gray-200 bg-white p-5 mt-5">
            <p className="text-base font-semibold text-gray-900">
              Welcome to Waypoint MVP
            </p>

            <p className="mt-1 text-sm leading-5 text-gray-600">
              You're seeing the first version of Waypoint. Explore the core features
              and help us shape what's coming next.
            </p>
          </div>
          <div className="mt-5">
            {upcomingTrip && (
              <TripCard
                key={upcomingTrip.id}
                trip={upcomingTrip}
              />
            )}
          </div>
          <div className="flex justify-center gap-7 text-sm text-gray-400 z-10">
            <a href="#" className="hover:text-gray-600">Privacy</a>
            <a href="#" className="hover:text-gray-600">Terms</a>
            <a href="#" className="hover:text-gray-600">Guidelines</a>
            <a href="#" className="hover:text-gray-600">© 2026 Waypoint</a>
          </div>
            
        </div>

              
      </div>
    )
}

export default Home;
