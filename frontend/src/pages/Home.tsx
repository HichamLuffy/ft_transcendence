import ButtonAreYouSure from "@/components/common/ButtonAreYouSure";
import { useAuth } from "@/providers/AuthProvider";
import TripCard, { type Trip } from "@/components/trips/TripCard";
import { useState } from "react";
import { useEffect } from "react";
import { customFetch } from "@/lib/utils";
import { useToast } from "@/providers/ToastProvider";
import Loading from "@/components/Loading";
import MiniSearchFunctionality from "@/components/friends/MiniSearchFunctionality";
import { Search, UserPlus } from 'lucide-react'

function Home() {
  const { user } = useAuth();
  const [upcomingTrip, setUpcomingTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('')
  useEffect(() => {
    const fetchupcomingTrip = async () => {
      try {
        setLoading(true)
        const res = await customFetch("/trips/upcoming")
        setUpcomingTrip(res.data)
      } catch (err) {
        
      } finally {
        setLoading(false)
      }
    }
    fetchupcomingTrip()
  }, [user])

  if (loading) {
    return <Loading className="h-40" message="Loading upcoming trip" />
  }

  return (
      <div className="grid grid-cols-1 lg:grid-cols-3 min-h-full">

        {/* LEFT SIDE */}
        <div className="lg:col-span-2 border-r space-y-4">
          left side
        </div>

        {/* RIGHT SIDE */}
        <div className="p-5 space-y-3 bg-[#f8fafc]">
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
