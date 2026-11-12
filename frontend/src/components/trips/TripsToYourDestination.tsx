import { Link } from "react-router"
import { Users } from "lucide-react"
import { toDate, daysBetween } from "@/components/trips/CurrentTripCard"

export interface SameDestinationTrips {
  ongoing_count: number
  upcoming_count: number
  city_ids: string[]
  city_names: string[]
  trips: {
    id: string
    name: string
    start_date: string
    end_date: string
    member_count: number
    city: { id: string; name: string | null; country: string | null; images: string[] }
  }[]
}

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1528360983277-13d401cdc186"
const MAX_SHOWN = 4

const shortDate = (s: string) =>
  toDate(s).toLocaleDateString("en-US", { month: "short", day: "numeric" })

// ONE place to change if your search page uses different query-param names
function buildSearchUrl(cityIds: string[]) {
  const params = new URLSearchParams({ tab: "trips", status: "upcoming" })
  cityIds.forEach((id) => params.append("city", id))
  return `/search?${params.toString()}`
}

function TripsToYourDestination({ data }: { data: SameDestinationTrips }) {
  const total = data.ongoing_count + data.upcoming_count
  // nothing to show: render nothing at all
  if (total === 0 || data.trips.length === 0) return null

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const title =
    data.city_names.length === 1
      ? `Other trips to ${data.city_names[0]}`
      : "Other trips to your destinations"

  const summary = [
    data.ongoing_count > 0 && `${data.ongoing_count} ongoing`,
    data.upcoming_count > 0 && `${data.upcoming_count} upcoming`,
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <section className="rounded-3xl border bg-white p-5">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-base font-bold text-gray-900">{title}</h2>
          <p className="text-xs text-gray-500">Public trips · {summary}</p>
        </div>
        {total > MAX_SHOWN && (
          <Link
            to={buildSearchUrl(data.city_ids)}
            className="shrink-0 text-sm font-semibold text-[var(--accent-deep)] hover:underline"
          >
            View all ({total})
          </Link>
        )}
      </div>

      <div className="space-y-1">
        {data.trips.slice(0, MAX_SHOWN).map((t) => {
          const start = toDate(t.start_date)
          const ongoing = start <= today
          const d = daysBetween(today, start)
          const status = ongoing ? "Ongoing" : d === 1 ? "Tomorrow" : `In ${d} days`

          return (
            <Link
              key={t.id}
              to={`/trips/${t.id}`}
              className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-[var(--tint)]"
            >
              <img
                src={t.city.images?.[0] || FALLBACK_IMAGE}
                alt={t.city.name ?? ""}
                className="h-14 w-14 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-900">{t.name}</p>
                <p className="truncate text-xs text-gray-500">
                  {t.city.name}
                  {t.city.country ? `, ${t.city.country}` : ""} · {shortDate(t.start_date)} –{" "}
                  {shortDate(t.end_date)}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    ongoing ? "bg-teal-500/10 text-teal-700" : "bg-[var(--tint)] text-[var(--accent-deep)]"
                  }`}
                >
                  {status}
                </span>
                <p className="mt-1 flex items-center justify-end gap-1 text-[11px] text-gray-400">
                  <Users size={11} /> {t.member_count}
                </p>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export default TripsToYourDestination