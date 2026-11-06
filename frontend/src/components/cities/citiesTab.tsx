
import { useEffect, useState } from "react"
import { MapPin } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import Loading from "@/components/Loading"
import PlaceCard, { type Place } from "@/components/places/PlaceCard"

interface CitiesTabProps {
  profileUserId: string
}

interface VisitedCity {
  city_id: string
  name: string | null
  country: string | null
  image_url: string | null
  first_visited_on: string
  trips_count: number
  avg_rating: number | null
}

function CitiesTab({ profileUserId }: CitiesTabProps) {
  const [cities, setCities] = useState<VisitedCity[]>([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()

  useEffect(() => {
    let cancelled = false

    const fetchVisitedCities = async () => {
      try {
        setLoading(true)

        const res = await customFetch(
          `/visits/${profileUserId}/visited-cities`
        )

        if (!cancelled) {
          setCities(res.data?.cities ?? [])
        }
      } catch (err) {
        if (!cancelled) {
          showToast(
            err instanceof Error
              ? err.message
              : "Could not fetch visited cities",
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
      fetchVisitedCities()
    }

    return () => {
      cancelled = true
    }
  }, [profileUserId, showToast])

  if (loading) {
    return <Loading className="h-40" message="Loading visited cities" />
  }

  if (cities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <MapPin size={32} className="mb-3 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          No visited cities yet.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-2 xl:grid-cols-3">
      {cities.map((city) => {
        const cardCity: Place = {
          id: city.city_id,
          name: city.name ?? "Unknown city",
          city_id: city.city_id,
          country: city.country,
          avg_rating: city.avg_rating,
          images: city.image_url
            ? [{ url: city.image_url }]
            : [],
        }

        return (
          <PlaceCard
            key={city.city_id}
            place={cardCity}
          />
        )
      })}
    </div>
  )
}

export default CitiesTab
