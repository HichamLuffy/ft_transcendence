
import { useEffect, useState } from "react"
import { Compass } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import { useAuth } from "@/providers/AuthProvider"
import Loading from "@/components/common/Loading"
import { useNavigate } from "react-router"
import PlaceCard, { type Place } from "./PlaceCard"
import { EmptyState } from "../common/EmptyState"


interface PlacesTabsProps {
  profileUserId: string
}

// Replace these fields with the exact fields from VisitedPlacesRead.
interface VisitedPlace {
  place_id: string
  name: string
  city_id: string
  city_name: string
  country?: string | null
  image_url: string | null
  avg_rating: number | null
}

function PlacesTabs({ profileUserId }: PlacesTabsProps) {
  const { user: currentUser } = useAuth()
  const isOwnProfile = currentUser?.user_id === profileUserId

  const [places, setPlaces] = useState<VisitedPlace[]>([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()
  const [total, setTotal] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false

    const fetchVisitedPlaces = async () => {
      try {
        setLoading(true)

        const res = await customFetch(
          `/visits/${profileUserId}/visited-places`
        )
        console.log("Visited places response:", res.data)
        console.log("First place:", res.data?.places?.[0])

        if (!cancelled) {
          setPlaces(res.data?.places ?? [])
          setTotal(res?.data.total ?? 0)
        }
      } catch (err) {
        if (!cancelled) {
          showToast(
            err instanceof Error
              ? err.message
              : "Could not fetch visited places",
            "error"
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    if (profileUserId) {
      fetchVisitedPlaces()
    }

    return () => {
      cancelled = true
    }
  }, [profileUserId, showToast])

  if (loading) {
    return <Loading className="h-40" message="Loading visited places" />
  }

  if (places.length === 0) {
    return (
      <EmptyState title="No visited places yet." message="The places you visit will appear here." icon={Compass}/>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="">
          <h1 className="text-sm font-semibold">Explored places</h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            {total} {total === 1 ? "place" : "places"} discovered
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Compass size={15}/>
          <span className="font-semibold tabular-nums"> {total}</span>
        </div>
      </div>
      <div>
        <div className="grid grid-cols-2 gap-2 xl:grid-cols-3">
          {places.map((place) => {
              const cardPlace: Place = {
              id: place.place_id,
              name: place.name,
              city_id: place.city_id,
              city: place.city_name,
              country: place.country ?? place.city_name,
              avg_rating: place.avg_rating,
              images: place.image_url
                  ? [{ url: place.image_url }]
                  : [],
              }

              return (
              <PlaceCard
                  key={place.place_id}
                  place={cardPlace}
              />
              )
          })}
          </div>
      </div>
    </div>
  )
}

export default PlacesTabs
