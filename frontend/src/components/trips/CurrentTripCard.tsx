import { useEffect, useState } from "react"
import { Link } from "react-router"
import { MapPin, Calendar, Check, Plus, ArrowRight } from "lucide-react"
import { customFetch } from "@/lib/utils"
import { useAuth } from "@/providers/AuthProvider"
import AddActivityModal from "./activities/AddActivityModal"
import { tripDayCount, type TripActivity   } from "./activities/types"

export interface CurrentTripData {
  id: string
  name: string
  start_date: string
  end_date: string
  conversation_id: string | null
  city: { id: string; name: string | null; country: string | null; images: string[] }
}

interface Activity {
  id: string
  day_number: number
  time: string | null
  title: string
  place_name: string | null
  is_done: boolean
}

interface Member {
  user_id: string
  role: "creator" | "organizer" | "member"
  image_url: string | null
  full_name: string
}

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1528360983277-13d401cdc186"
const DAY_MS = 86_400_000
const MAX_TODAY = 3

// "2026-10-12" -> local midnight (avoids timezone shifts)
export const toDate = (s: string) => new Date(`${s.slice(0, 10)}T00:00:00`)
export const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY_MS)
const fmt = (s: string) => toDate(s).toLocaleDateString("en-US", { month: "short", day: "numeric" })

// shared with Home so the page and the card always agree
export function tripDayInfo(startDate: string, endDate: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const start = toDate(startDate)
  const end = toDate(endDate)
  const totalDays = daysBetween(start, end) + 1
  const dayNumber = Math.min(Math.max(daysBetween(start, today) + 1, 1), totalDays)
  const daysLeft = Math.max(daysBetween(today, end), 0)
  return { totalDays, dayNumber, daysLeft, percent: Math.round((dayNumber / totalDays) * 100) }
}

const byTime = (a: Activity, b: Activity) =>
  a.day_number - b.day_number || (a.time ?? "").localeCompare(b.time ?? "")

function CurrentTripCard({ trip }: { trip: CurrentTripData }) {
  const { user } = useAuth()
  const [activities, setActivities] = useState<Activity[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [loaded, setLoaded] = useState(false)
  const [imgFailed, setImgFailed] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [acts, detail] = await Promise.all([
          customFetch(`/trips/${trip.id}/activities`),
          customFetch(`/trips/${trip.id}`),
        ])
        if (cancelled) return
        setActivities(acts.data ?? [])
        setMembers(detail.data?.members ?? [])
      } catch (err) {
        console.error("Failed to load current trip details:", err)
      } finally {
        if (!cancelled) setLoaded(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [trip.id])

  const { totalDays, dayNumber, percent } = tripDayInfo(trip.start_date, trip.end_date)

  // same formula as TripPage: done / total activities
  const totalActivities = activities.length
  const doneActivities = activities.filter((a) => a.is_done).length

  const todays = activities.filter((a) => a.day_number === dayNumber).sort(byTime)
  const shownToday = todays.slice(0, MAX_TODAY)
  const hiddenToday = todays.length - shownToday.length
  const nextLater = activities
    .filter((a) => !a.is_done && a.day_number > dayNumber)
    .sort(byTime)[0]

  const myRole = members.find((m) => m.user_id === user?.user_id)?.role
  const canAdd = myRole === "creator" || myRole === "organizer"

  const coverImage = imgFailed ? FALLBACK_IMAGE : trip.city.images?.[0] || FALLBACK_IMAGE
  const end = toDate(trip.end_date)

  return (
    <article className="overflow-hidden rounded-3xl border bg-white">
      {/* One hero image */}
      <div className="relative h-36 bg-[var(--tint)] sm:h-44">
        <img
          src={coverImage}
          alt={trip.city.name ?? "Trip destination"}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-[center_30%]"
        />
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        {/* Title + day counter */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-black text-gray-900 sm:text-3xl">{trip.name}</h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
              <span className="flex min-w-0 items-center gap-1.5">
                <MapPin size={14} className="shrink-0" />
                <Link
                  to={`/places/id/${trip.city.id}`}
                  className="truncate hover:text-[var(--accent-deep)] hover:underline"
                >
                  {trip.city.name}
                  {trip.city.country ? `, ${trip.city.country}` : ""}
                </Link>
              </span>
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <Calendar size={14} className="shrink-0" />
                {fmt(trip.start_date)} – {fmt(trip.end_date)}, {end.getFullYear()}
              </span>
            </div>
          </div>

          <p className="shrink-0 text-lg font-bold text-gray-900 sm:text-xl">
            Day <span className="text-[var(--accent-deep)]">{dayNumber}</span>
            <span className="font-medium text-gray-400"> of {totalDays}</span>
          </p>
        </div>

        {/* One time bar */}
        <div
          className="h-1.5 overflow-hidden rounded-full bg-[var(--tint)]"
          role="progressbar"
          aria-label="Trip progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>

        {/* Today's plan */}
        <section>
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <h3 className="text-sm font-semibold text-gray-900">Today</h3>
            {totalActivities > 0 && (
              <span className="text-xs text-gray-500">
                {doneActivities} of {totalActivities} activities done
              </span>
            )}
          </div>

          {!loaded ? (
            <div className="h-16 animate-pulse rounded-2xl bg-gray-50" />
          ) : shownToday.length > 0 ? (
            <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-100">
              {shownToday.map((a, i) => (
                <li key={a.id}>
                  <Link
                    to={`/trips/${trip.id}`}
                    className="flex items-center gap-3 px-3.5 py-3 transition-colors hover:bg-[var(--tint)]"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        a.is_done
                          ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                          : "border-gray-300"
                      }`}
                    >
                      {a.is_done && <Check size={12} />}
                    </span>
                    <span className="w-11 shrink-0 text-sm tabular-nums text-gray-500">
                      {i === 0 || a.time !== shownToday[i - 1].time
                        ? a.time?.slice(0, 5) ?? "--:--"
                        : ""}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate text-sm font-medium ${
                          a.is_done ? "text-gray-400 line-through" : "text-gray-900"
                        }`}
                      >
                        {a.title}
                      </span>
                      {a.place_name && (
                        <span className="block truncate text-xs text-gray-500">{a.place_name}</span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
              {hiddenToday > 0 && (
                <li>
                  <Link
                    to={`/trips/${trip.id}`}
                    className="flex items-center justify-between px-3.5 py-2.5 text-xs font-medium text-[var(--accent-deep)] hover:bg-[var(--tint)]"
                  >
                    +{hiddenToday} more today <ArrowRight size={14} />
                  </Link>
                </li>
              )}
            </ul>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--tint)] px-4 py-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900">Nothing planned for today</p>
                {nextLater && (
                  <p className="truncate text-xs text-gray-500">
                    Next up: Day {nextLater.day_number} · {nextLater.title}
                  </p>
                )}
              </div>
              {canAdd && (
                  <button
                      type="button"
                      onClick={() => setModalOpen(true)}
                      className="flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[var(--accent-deep)] shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
                  >
                      <Plus size={15} />
                      Add an activity
                  </button>
              )}
            </div>
          )}
        </section>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
          <div className="flex items-center gap-2">
            <div className="flex items-center -space-x-2">
              {members.slice(0, 4).map((m) => (
                <img
                  key={m.user_id}
                  src={m.image_url || "/default.png"}
                  alt={m.full_name}
                  title={m.full_name}
                  className="h-8 w-8 rounded-full border-2 border-white object-cover"
                />
              ))}
              {members.length > 4 && (
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-gray-100 text-xs font-medium text-gray-600">
                  +{members.length - 4}
                </span>
              )}
            </div>
            {members.length > 0 && (
              <span className="text-xs text-gray-500">
                {members.length} {members.length === 1 ? "traveler" : "travelers"}
              </span>
            )}
          </div>

          <div className="flex w-full gap-2 sm:w-auto">
            <Link
              to={`/trips/${trip.id}`}
              className="flex-1 whitespace-nowrap rounded-full bg-[var(--accent)] px-5 py-2.5 text-center text-sm font-semibold text-white transition-opacity hover:opacity-90 sm:flex-none"
            >
              View itinerary
            </Link>
            {trip.conversation_id && (
              <Link
                to={`/messages/${trip.conversation_id}`}
                className="flex-1 whitespace-nowrap rounded-full bg-gray-100 px-5 py-2.5 text-center text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-200 sm:flex-none"
              >
                Trip chat
              </Link>
            )}
          </div>
        </div>
      </div>
      <AddActivityModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          tripId={trip.id}
          cityId={trip.city.id}
          dayCount={tripDayCount(trip.start_date, trip.end_date)}
          defaultDay={dayNumber}
          onCreated={(activity: TripActivity) => {
              setActivities((current) => [...current, activity])
              setModalOpen(false)
          }}
      />
    </article>
  )
}

export default CurrentTripCard