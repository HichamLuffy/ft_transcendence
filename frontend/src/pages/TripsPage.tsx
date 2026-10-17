import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import TripCard, { type Trip } from "@/components/trips/TripCard";
import Loading from "@/components/Loading";
import { customFetch } from "@/lib/utils";
import TripPostCard from "@/components/trips/TripPostCard";

function TripsPage() {
    const [search, setSearch] = useState("")
    const [trips, setTrips] = useState<Trip[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTrips = async () => {
            try{
                setLoading(true)
                const query = search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ""
                const res = await customFetch(`/trips/search${query}`);
                setTrips(res.data || [])
            } catch (err) {
                setTrips([])
            } finally {
                setLoading(false)
            }
        }
        const timeout = setTimeout(fetchTrips, 300)
        return () => clearTimeout(timeout)
    }, [search])

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 min-h-full">
            {/* LEFT SIDE */}
            <div className="lg:col-span-2 border-r space-y-4 p-4">
                list of trips
                <div className="relative">
                    <Search
                    size={18}
                    className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground"
                    />

                    <input
                        
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search public trips..."
                        className="h-11 w-full rounded-full border bg-background pl-10 pr-4 outline-none transition-colors focus:border-accent"
                    />
                </div>
                {loading ? (
                    <Loading message="Loading trips" />
                ) : trips.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center p-10">
                        No public trips found.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {trips.map((trip) => (
                            <TripCard key={trip.id} trip={trip} />
                        ))}
                    </div>
                )}
            </div>
            
            {/* right side */}
            <div className="p-5 space-y-3 bg-[#f8fafc]">
                <div className="p-5 space-y-6 bg-[#f8fafc]">
                    <div>
                        <h2 className="font-semibold text-lg">Filter trips</h2>
                        <p className="text-sm text-muted-foreground">
                            Find a trip that matches your plans.
                        </p>
                    </div>

                    {/* Destination */}
                    <div>
                        <label className="text-sm font-medium">Destination</label>
                        <input
                            placeholder="e.g. Marrakech"
                            className="mt-2 h-10 w-full rounded-lg border bg-background px-3"
                        />
                    </div>

                    {/* Duration */}
                    <div>
                        <label className="text-sm font-medium">Duration</label>
                        <select className="mt-2 h-10 w-full rounded-lg border bg-background px-3">
                            <option>Any duration</option>
                            <option>1–3 days</option>
                            <option>4–7 days</option>
                            <option>7+ days</option>
                        </select>
                    </div>

                    <button className="w-full rounded-lg bg-accent py-2.5 text-white">
                        Apply filters
                    </button>
                </div>
            </div>
        </div>
    );
}

export default TripsPage