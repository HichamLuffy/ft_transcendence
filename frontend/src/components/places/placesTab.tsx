
import { useEffect, useState } from "react"
import { Lock, MapPin } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import { useAuth } from "@/providers/AuthProvider"
import Loading from "@/components/Loading"
import { useNavigate } from "react-router"
import PlaceCard, { type Place } from "./PlaceCard"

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
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <MapPin size={32} className="mb-3 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          No visited places yet.
        </p>
      </div>
    )
  }

  return (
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
  )
}

export default PlacesTabs
