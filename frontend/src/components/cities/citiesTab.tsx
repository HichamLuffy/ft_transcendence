
import { useEffect, useState } from "react"
import { Building2 } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { useToast } from "@/providers/ToastProvider"
import Loading from "@/components/common/Loading"
import PlaceCard, { type Place } from "@/components/places/PlaceCard"
import { EmptyState } from "../common/EmptyState"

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
  const [total, setTotal] = useState(0)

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
          setTotal(res.data?.total ?? 0)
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
      <EmptyState
        title="No cities explored yet."
        message="The cities you visit will find their home here."
        icon={Building2}
      />
    )
  }

  return (
    <div className="space-y-4">
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-sm font-semibold">Explored cities</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          {total} {total === 1 ? "city" : "cities"} discovered
        </p>
      </div>
      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Building2 size={15} />
        <span className="font-semibold tabular-nums">{total}</span>
      </div>
    </div>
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
    </div>
  )
}

export default CitiesTab
