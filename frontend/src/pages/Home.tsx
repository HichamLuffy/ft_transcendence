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
import { useWebSocket } from "@/providers/WebSocketProvider";

function Home() {
  const { user } = useAuth();

  const [upcomingTrip, setUpcomingTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast()

  const {getSocketInstance, status} = useWebSocket()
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

  if (loading) {
    return <Loading className="h-40" message="Loading upcoming trip" />
  }

  return (
      <div className="grid grid-cols-1 lg:grid-cols-3 min-h-full p-3">
        <div>
          <h1 className="text-3xl font-black">Home</h1>
          <p>Good to see you, {user?.full_name} — your next adventure is getting closer.</p>
        </div>

        <div>{status}</div>
        {/* RIGHT SIDE */}
        
          <div>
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
    )
}

export default Home;
