import { useEffect, useState } from "react"
import { Link } from "react-router"
import { MapPin, Calendar, ArrowRight, Landmark } from "lucide-react"
import { customFetch } from "@/lib/utils"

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
  image_url: string | null
  full_name: string
}

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1528360983277-13d401cdc186"
const DAY_MS = 86_400_000

// "2026-10-12" -> local midnight (avoids timezone shifts)
const toDate = (s: string) => new Date(`${s.slice(0, 10)}T00:00:00`)
const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY_MS)
const fmt = (s: string) =>
  toDate(s).toLocaleDateString("en-US", { month: "short", day: "numeric" })

function CurrentTripCard({ trip }: { trip: CurrentTripData }) {
  const [activities, setActivities] = useState<Activity[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [imgFailed, setImgFailed] = useState(false)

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
      }
    })()
    return () => { cancelled = true }
  }, [trip.id])

  // ---- time numbers (from the dates) ----
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const start = toDate(trip.start_date)
  const end = toDate(trip.end_date)

  const totalDays = daysBetween(start, end) + 1
  const dayNumber = Math.min(Math.max(daysBetween(start, today) + 1, 1), totalDays)
  const daysLeft = Math.max(daysBetween(today, end), 0)
  const tripDonePercent = Math.round((dayNumber / totalDays) * 100)

  // ---- planning progress (same formula as TripPage: done / total activities) ----
  const totalActivities = activities.length
  const doneActivities = activities.filter((a) => a.is_done).length
  const planningPercent =
    totalActivities > 0 ? Math.round((doneActivities / totalActivities) * 100) : 0

  // ---- next activity: first not-done one from today onward ----
  const next = activities
    .filter((a) => !a.is_done && a.day_number >= dayNumber)
    .sort((a, b) => a.day_number - b.day_number || (a.time ?? "").localeCompare(b.time ?? ""))[0]

  // same source as TripPage: first city image, with a fallback
  const coverImage = imgFailed ? FALLBACK_IMAGE : trip.city.images?.[0] || FALLBACK_IMAGE

  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border bg-white xl:flex-row">
      {/* COVER: banner on top, side image only when there is enough room */}
      <div className="relative h-40 w-full shrink-0 bg-gradient-to-br from-blue-100 to-blue-200 sm:h-44 xl:h-auto xl:w-52">
        <img
          src={coverImage}
          alt={trip.city.name ?? "Trip destination"}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
        <div className="absolute left-4 top-4 rounded-xl bg-white/95 px-3 py-1.5 text-center shadow">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
            {start.toLocaleDateString("en-US", { month: "short" })}
          </p>
          <p className="text-lg font-bold leading-none">{start.getDate()}</p>
        </div>
      </div>

      {/* CONTENT: one vertical stack, so nothing is ever squeezed */}
      <div className="flex min-w-0 flex-1 flex-col gap-5 p-5 sm:p-6">
        {/* 1. Header */}
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-400">
            My current trip
          </p>
          <h2 className="mt-1.5 truncate text-2xl font-black text-gray-900 sm:text-3xl">
            {trip.name}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
            <span className="flex min-w-0 items-center gap-1.5">
              <MapPin size={14} className="shrink-0 text-blue-600" />
              <Link
                to={`/places/id/${trip.city.id}`}
                className="truncate hover:text-blue-600 hover:underline"
              >
                {trip.city.name}
                {trip.city.country ? `, ${trip.city.country}` : ""}
              </Link>
            </span>
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <Calendar size={14} className="shrink-0 text-blue-600" />
              {fmt(trip.start_date)} – {fmt(trip.end_date)}, {end.getFullYear()}
            </span>
          </div>
        </div>

        {/* 2. Stats: three equal columns, always on one row */}
        <div className="grid grid-cols-3 divide-x divide-gray-100 rounded-2xl border border-gray-100 bg-gray-50/60 py-3">
          <Stat value={String(daysLeft)} label="Days left" accent />
          <Stat value={`${tripDonePercent}%`} label="Trip done" accent />
          <Stat value={String(totalDays)} label="Days long" />
        </div>

        {/* 3. Next activity: full width, text truncates, time never gets cut */}
        <Link
          to={`/trips/${trip.id}`}
          className="group flex items-center gap-3 rounded-2xl bg-blue-50/70 p-3.5 transition-colors hover:bg-blue-50"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
            <Landmark size={20} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-blue-600">
              Next activity
            </p>
            {next ? (
              <>
                <p className="truncate font-semibold text-gray-900">{next.title}</p>
                {next.place_name && (
                  <p className="truncate text-xs text-gray-500">{next.place_name}</p>
                )}
              </>
            ) : (
              <p className="text-sm text-gray-500">Nothing planned yet</p>
            )}
          </div>

          {next && (
            <div className="shrink-0 text-right">
              <p className="text-sm font-semibold text-gray-900">
                {next.time?.slice(0, 5) ?? "--:--"}
              </p>
              <p className="whitespace-nowrap text-xs text-gray-500">
                {next.day_number === dayNumber ? "Today" : `Day ${next.day_number}`}
              </p>
            </div>
          )}

          <ArrowRight
            size={16}
            className="shrink-0 text-blue-600 transition-transform group-hover:translate-x-0.5"
          />
        </Link>

        {/* 4. Planning progress: full width */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-3 text-[11px] font-semibold uppercase tracking-widest">
            <span className="text-gray-400">Planning progress</span>
            <span className="whitespace-nowrap text-blue-600">
              {totalActivities > 0
                ? `${doneActivities} of ${totalActivities} done · ${planningPercent}%`
                : "No activities yet"}
            </span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-gray-100"
            role="progressbar"
            aria-label="Planning progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={planningPercent}
          >
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all"
              style={{ width: `${planningPercent}%` }}
            />
          </div>
        </div>

        {/* 5. Footer: avatars left, buttons right, wraps cleanly when narrow */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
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
    </div>
  )
}

function Stat({ value, label, accent = false }: { value: string; label: string; accent?: boolean }) {
  return (
    <div className="px-2 text-center">
      <p className={`text-2xl font-black sm:text-3xl ${accent ? "text-blue-600" : "text-gray-900"}`}>
        {value}
      </p>
      <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-gray-400 sm:text-[11px]">
        {label}
      </p>
    </div>
  )
}

export default CurrentTripCard